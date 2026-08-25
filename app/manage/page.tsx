import { and, eq } from "drizzle-orm";
import { ManageAlerts } from "@/components/manage-alerts";
import { database } from "@/lib/db";
import { alerts, itineraries } from "@/lib/db/schema";
import { findRecipientByManageToken } from "@/lib/alerts";

export default async function ManagePage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const token = (await searchParams).token;
  if (!token) return <main className="shell"><div className="panel"><h1>Secure link required</h1><p>Open the alert-management link from your email.</p></div></main>;
  const recipient = await findRecipientByManageToken(token);
  if (!recipient) return <main className="shell"><div className="panel"><h1>Link expired</h1><p>Create a new alert or use a newer email link.</p></div></main>;
  const rows = await database().select({ id: alerts.id, airline: itineraries.airline, origin: itineraries.departureAirport, destination: itineraries.arrivalAirport, minimum: alerts.minPriceHkd, maximum: alerts.maxPriceHkd, active: alerts.active, notifiedAt: alerts.notifiedAt }).from(alerts).innerJoin(itineraries, eq(alerts.itineraryId, itineraries.id)).where(and(eq(alerts.recipientId, recipient.id)));
  return <ManageAlerts token={token} email={recipient.email} alerts={rows.map((item) => ({ id: item.id, airline: item.airline, route: `${item.origin} → ${item.destination}`, minimum: item.minimum, maximum: item.maximum, active: item.active, notified: Boolean(item.notifiedAt) }))} />;
}
