-- Kode unik 3 digit (100–999) untuk memudahkan verifikasi admin
-- Admin mencocokkan 3 digit terakhir nominal transfer dengan kode ini
ALTER TABLE "payments" ADD COLUMN "kode_unik" smallint NOT NULL DEFAULT 0;
