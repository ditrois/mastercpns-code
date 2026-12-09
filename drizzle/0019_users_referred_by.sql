ALTER TABLE "users"
  ADD COLUMN "referred_by_affiliate_id" uuid REFERENCES "affiliates"("id") ON DELETE SET NULL;
