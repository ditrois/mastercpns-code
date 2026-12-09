-- Tingkatkan default hati dari 1 ke 3; pengguna lama dengan hearts=1 juga diperbarui
ALTER TABLE "users" ALTER COLUMN "hearts" SET DEFAULT 3;
UPDATE "users" SET "hearts" = 3 WHERE "hearts" < 3;
