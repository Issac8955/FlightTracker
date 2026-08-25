import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { database } from "@/lib/db";
import { alerts, itineraries, recipients } from "@/lib/db/schema";
import { sendVerificationEmail } from "@/lib/email";
import { createToken, tokenExpiry, tokenHash } from "@/lib/tokens";
import { alertSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const parsed = alertSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid alert" }, { status: 400 });
  try {
    const db = database(); const data = parsed.data; const token = createToken();
    const recipient = await db.insert(recipients).values({ email: data.email, verificationTokenHash: tokenHash(token), verificationExpiresAt: tokenExpiry() }).onConflictDoUpdate({ target: recipients.email, set: { verificationTokenHash: tokenHash(token), verificationExpiresAt: tokenExpiry(), consentedAt: new Date() } }).returning({ id: recipients.id });
    const itinerary = await db.insert(itineraries).values({ providerOfferId: data.offer.id, airline: data.offer.airline, departureAirport: data.offer.departureAirport, arrivalAirport: data.offer.arrivalAirport, departureTime: data.offer.departureTime, arrivalTime: data.offer.arrivalTime, durationMinutes: data.offer.durationMinutes, stops: data.offer.stops, search: { ...data.search, returnDate: data.search.returnDate || undefined } }).returning({ id: itineraries.id });
    await db.insert(alerts).values({ recipientId: recipient[0].id, itineraryId: itinerary[0].id, minPriceHkd: data.minPriceHkd, maxPriceHkd: data.maxPriceHkd, active: false });
    await sendVerificationEmail(data.email, token);
    return NextResponse.json({ message: "Check your email to verify and activate this alert." }, { status: 201 });
  } catch (error) { console.error(error); return NextResponse.json({ error: "Unable to create the alert. Check database and email configuration." }, { status: 503 }); }
}
