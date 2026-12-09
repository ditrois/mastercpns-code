CREATE TABLE IF NOT EXISTS "bulk_orders" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "buyer_user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "subtotal" integer NOT NULL,
  "discount_percent" smallint NOT NULL DEFAULT 0,
  "amount" integer NOT NULL,
  "kode_unik" smallint NOT NULL DEFAULT 0,
  "status" "payment_status" NOT NULL DEFAULT 'pending',
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "submitted_at" timestamptz,
  "verified_at" timestamptz,
  "verified_by" uuid REFERENCES "users"("id") ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS "bulk_order_items" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "order_id" uuid NOT NULL REFERENCES "bulk_orders"("id") ON DELETE CASCADE,
  "recipient_email" text NOT NULL,
  "paket" "paket_premium" NOT NULL,
  "amount" integer NOT NULL,
  "is_self" boolean NOT NULL DEFAULT false
);
CREATE INDEX IF NOT EXISTS "bulk_order_items_order_idx" ON "bulk_order_items" ("order_id");

CREATE TABLE IF NOT EXISTS "pending_premium_grants" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "email" text NOT NULL,
  "hari" integer NOT NULL,
  "order_item_id" uuid REFERENCES "bulk_order_items"("id") ON DELETE SET NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "claimed_at" timestamptz,
  "claimed_by_user_id" uuid REFERENCES "users"("id") ON DELETE SET NULL
);
CREATE INDEX IF NOT EXISTS "pending_grants_unclaimed_email_idx"
  ON "pending_premium_grants" ("email") WHERE "claimed_at" IS NULL;
