CREATE TABLE "recipients" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "email" text NOT NULL UNIQUE,
  "verified_at" timestamp with time zone,
  "consented_at" timestamp with time zone DEFAULT now() NOT NULL,
  "verification_token_hash" text,
  "verification_expires_at" timestamp with time zone,
  "manage_token_hash" text,
  "manage_token_expires_at" timestamp with time zone,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "itineraries" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "provider_offer_id" text NOT NULL,
  "airline" text NOT NULL,
  "departure_airport" text NOT NULL,
  "arrival_airport" text NOT NULL,
  "departure_time" text NOT NULL,
  "arrival_time" text NOT NULL,
  "duration_minutes" integer NOT NULL,
  "stops" integer NOT NULL,
  "search" jsonb NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "alerts" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "recipient_id" uuid NOT NULL REFERENCES "recipients"("id") ON DELETE cascade,
  "itinerary_id" uuid NOT NULL REFERENCES "itineraries"("id") ON DELETE cascade,
  "min_price_hkd" integer,
  "max_price_hkd" integer,
  "active" boolean DEFAULT false NOT NULL,
  "notified_at" timestamp with time zone,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "notifications" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "alert_id" uuid NOT NULL REFERENCES "alerts"("id") ON DELETE cascade,
  "price_hkd" integer NOT NULL,
  "sent_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE UNIQUE INDEX "notification_once_per_alert" ON "notifications" USING btree ("alert_id");

CREATE TABLE "cron_runs" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "run_date" text NOT NULL UNIQUE,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);
