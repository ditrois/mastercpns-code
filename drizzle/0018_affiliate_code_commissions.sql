-- Tambah kode unik afiliasi untuk link referral
ALTER TABLE "affiliates" ADD COLUMN "code" varchar(10);
UPDATE "affiliates" SET "code" = UPPER(SUBSTRING(REPLACE(id::text, '-', ''), 1, 8));
ALTER TABLE "affiliates" ALTER COLUMN "code" SET NOT NULL;
ALTER TABLE "affiliates" ADD CONSTRAINT "affiliates_code_unique" UNIQUE("code");
--> statement-breakpoint

-- Log per-transaksi komisi (untuk hitung komisi hari ini / minggu ini)
CREATE TABLE "affiliate_commissions" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "affiliate_id" uuid NOT NULL,
  "payment_id" uuid,
  "amount" integer NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "affiliate_commissions" ADD CONSTRAINT "affiliate_commissions_affiliate_id_fk"
  FOREIGN KEY ("affiliate_id") REFERENCES "public"."affiliates"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "affiliate_commissions" ADD CONSTRAINT "affiliate_commissions_payment_id_fk"
  FOREIGN KEY ("payment_id") REFERENCES "public"."payments"("id") ON DELETE set null ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX "affiliate_commissions_idx" ON "affiliate_commissions" ("affiliate_id", "created_at");
