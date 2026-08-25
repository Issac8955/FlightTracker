import { boolean, integer, jsonb, pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";

export const recipients = pgTable("recipients", {
  id: uuid("id").defaultRandom().primaryKey(), email: text("email").notNull().unique(), verifiedAt: timestamp("verified_at", { withTimezone: true }), consentedAt: timestamp("consented_at", { withTimezone: true }).notNull().defaultNow(), verificationTokenHash: text("verification_token_hash"), verificationExpiresAt: timestamp("verification_expires_at", { withTimezone: true }), manageTokenHash: text("manage_token_hash"), manageTokenExpiresAt: timestamp("manage_token_expires_at", { withTimezone: true }), createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
});

export const itineraries = pgTable("itineraries", {
  id: uuid("id").defaultRandom().primaryKey(), providerOfferId: text("provider_offer_id").notNull(), airline: text("airline").notNull(), departureAirport: text("departure_airport").notNull(), arrivalAirport: text("arrival_airport").notNull(), departureTime: text("departure_time").notNull(), arrivalTime: text("arrival_time").notNull(), durationMinutes: integer("duration_minutes").notNull(), stops: integer("stops").notNull(), search: jsonb("search").notNull(), createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
});

export const alerts = pgTable("alerts", {
  id: uuid("id").defaultRandom().primaryKey(), recipientId: uuid("recipient_id").notNull().references(() => recipients.id, { onDelete: "cascade" }), itineraryId: uuid("itinerary_id").notNull().references(() => itineraries.id, { onDelete: "cascade" }), minPriceHkd: integer("min_price_hkd"), maxPriceHkd: integer("max_price_hkd"), active: boolean("active").notNull().default(false), notifiedAt: timestamp("notified_at", { withTimezone: true }), createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
});

export const notifications = pgTable("notifications", { id: uuid("id").defaultRandom().primaryKey(), alertId: uuid("alert_id").notNull().references(() => alerts.id, { onDelete: "cascade" }), priceHkd: integer("price_hkd").notNull(), sentAt: timestamp("sent_at", { withTimezone: true }).notNull().defaultNow() }, (table) => [uniqueIndex("notification_once_per_alert").on(table.alertId)]);
export const cronRuns = pgTable("cron_runs", { id: uuid("id").defaultRandom().primaryKey(), runDate: text("run_date").notNull().unique(), createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow() });
