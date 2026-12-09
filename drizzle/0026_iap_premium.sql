ALTER TABLE "users" ADD COLUMN "iap_premium_until" timestamp with time zone;

CREATE TABLE "revenuecat_events" (
  "id" text PRIMARY KEY NOT NULL,
  "user_id" uuid REFERENCES "users"("id") ON DELETE SET NULL,
  "type" text NOT NULL,
  "payload" jsonb NOT NULL,
  "received_at" timestamp with time zone DEFAULT now() NOT NULL
);
