ALTER TABLE "users" ADD COLUMN "email_verified_at" timestamptz;

-- Pengguna lama dianggap sudah terverifikasi supaya tidak terkunci bila
-- verifikasi email diaktifkan (RESEND_API_KEY diisi) di kemudian hari.
UPDATE "users" SET "email_verified_at" = now();

CREATE TABLE IF NOT EXISTS "email_verification_tokens" (
  "id" text PRIMARY KEY NOT NULL,
  "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "expires_at" timestamptz NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "email_verif_user_idx" ON "email_verification_tokens" ("user_id");
