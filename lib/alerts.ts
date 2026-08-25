import { and, eq, gt, isNotNull } from "drizzle-orm";
import { database } from "./db";
import { alerts, cronRuns, itineraries, notifications, recipients } from "./db/schema";
import { searchFlights } from "./flights";
import { sendPriceMatchEmail } from "./email";
import { createToken, tokenExpiry, tokenHash } from "./tokens";
import { isPriceMatch } from "./validation";
import type { FlightSearch } from "./types";

export async function verifyAndCreateManageToken(token: string) {
  const db = database(); const now = new Date(); const hash = tokenHash(token); const manageToken = createToken();
  const result = await db.update(recipients).set({ verifiedAt: now, verificationTokenHash: null, verificationExpiresAt: null, manageTokenHash: tokenHash(manageToken), manageTokenExpiresAt: tokenExpiry(24 * 30) }).where(and(eq(recipients.verificationTokenHash, hash), gt(recipients.verificationExpiresAt, now))).returning({ id: recipients.id });
  if (!result.length) return null;
  await db.update(alerts).set({ active: true }).where(eq(alerts.recipientId, result[0].id));
  return manageToken;
}

export async function findRecipientByManageToken(token: string) {
  return database().query.recipients.findFirst({ where: and(eq(recipients.manageTokenHash, tokenHash(token)), gt(recipients.manageTokenExpiresAt, new Date())) });
}

export async function runDailyPriceCheck() {
  const db = database(); const runDate = new Date().toISOString().slice(0, 10);
  const lock = await db.insert(cronRuns).values({ runDate }).onConflictDoNothing().returning({ id: cronRuns.id });
  if (!lock.length) return { skipped: true, checked: 0, notified: 0 };
  const activeAlerts = await db.select({ alert: alerts, itinerary: itineraries, recipient: recipients }).from(alerts).innerJoin(itineraries, eq(alerts.itineraryId, itineraries.id)).innerJoin(recipients, eq(alerts.recipientId, recipients.id)).where(and(eq(alerts.active, true), isNotNull(recipients.verifiedAt), isNotNull(recipients.manageTokenHash)));
  let notified = 0;
  for (const row of activeAlerts) {
    if (row.alert.notifiedAt) continue;
    try {
      const offers = await searchFlights(row.itinerary.search as FlightSearch);
      const offer = offers.find((item) => item.departureAirport === row.itinerary.departureAirport && item.arrivalAirport === row.itinerary.arrivalAirport && item.airline === row.itinerary.airline) ?? offers[0];
      if (!offer || !isPriceMatch(offer.priceHkd, row.alert.minPriceHkd, row.alert.maxPriceHkd)) continue;
      const manageToken = createToken();
      await db.update(recipients).set({ manageTokenHash: tokenHash(manageToken), manageTokenExpiresAt: tokenExpiry(24 * 30) }).where(eq(recipients.id, row.recipient.id));
      await sendPriceMatchEmail({ email: row.recipient.email, airline: offer.airline, origin: offer.departureAirport, destination: offer.arrivalAirport, priceHkd: offer.priceHkd, manageToken });
      await db.insert(notifications).values({ alertId: row.alert.id, priceHkd: offer.priceHkd }).onConflictDoNothing();
      await db.update(alerts).set({ notifiedAt: new Date() }).where(eq(alerts.id, row.alert.id)); notified++;
    } catch (error) { console.error("Price check failed", { alertId: row.alert.id, error }); }
  }
  return { skipped: false, checked: activeAlerts.length, notified };
}
