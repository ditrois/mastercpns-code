ALTER TABLE "users" DROP COLUMN IF EXISTS "referral_code";
ALTER TABLE "users" DROP COLUMN IF EXISTS "referred_by";
DROP TABLE IF EXISTS "referral_rewards";
DROP TYPE IF EXISTS "public"."jenis_hadiah_referal";
