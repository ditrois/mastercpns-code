ALTER TABLE "sessions" ADD COLUMN "client" text;
ALTER TABLE "sessions" ADD COLUMN "last_seen_at" timestamp with time zone;
ALTER TABLE "users" ADD COLUMN "deleted_at" timestamp with time zone;
