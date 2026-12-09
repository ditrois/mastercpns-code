"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { getDb } from "@/db";
import { cekRateLimit, getRateLimitKey } from "@/lib/rate-limit";
import { cookies } from "next/headers";
import {
  deleteSessionCookie,
  getSessionCookie,
  setSessionCookie,
} from "@/server/auth/cookies";
import {
  createSession,
  generateSessionToken,
  invalidateSession,
} from "@/server/auth/session";
import { loginUser, registerUser } from "@/server/services/auth";
import { bootstrapAdmin } from "@/server/services/bootstrap-admin";
import {
  appUrl,
  kirimEmailVerifikasi,
  verifikasiEmailAktif,
} from "@/lib/email";
import {
  buatTokenVerifikasi,
  tandaiEmailTerverifikasi,
} from "@/server/services/email-verification";
import { getCurrentUser } from "@/server/auth/current-user";
import { klaimGrantTertunda } from "@/server/services/bulk-purchase";

export type NilaiDaftar = {
  displayName?: string;
  email?: string;
  whatsappNumber?: string;
};

/**
 * `nilai` mengembalikan input non-sensitif agar form tidak kosong saat
 * validasi gagal (kata sandi sengaja tidak dikirim balik ke klien).
 */
export type AuthFormState = { error: string | null; nilai?: NilaiDaftar };

const skemaDaftar = z.object({
  displayName: z
    .string()
    .trim()
    .min(3, "Nama minimal 3 karakter")
    .max(50, "Nama maksimal 50 karakter"),
  email: z.email("Alamat email tidak valid"),
  password: z.string().min(8, "Kata sandi minimal 8 karakter"),
  whatsappNumber: z
    .string()
    .trim()
    .min(8, "Nomor WhatsApp minimal 8 digit")
    .max(20, "Nomor WhatsApp terlalu panjang")
    .regex(/^[0-9+\-\s()]+$/, "Nomor WhatsApp hanya boleh mengandung angka"),
});

const skemaMasuk = z.object({
  email: z.email("Alamat email tidak valid"),
  password: z.string().min(1, "Kata sandi wajib diisi"),
});

async function mulaiSesi(userId: string) {
  const token = generateSessionToken();
  const sesi = await createSession(getDb(), token, userId);
  await setSessionCookie(token, sesi.expiresAt);
}

export async function daftarAction(
  _state: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  // Batasi pembuatan akun per IP: cegah satu orang bikin banyak akun.
  // Longgar (10/jam) agar tidak memblokir grup yang berbagi IP (mis. wifi
  // bimbel atau CGNAT seluler) — mayoritas pengguna di jaringan bersama.
  // Simpan input non-sensitif untuk dikembalikan bila terjadi error,
  // agar pengguna tidak perlu mengetik ulang semuanya.
  const nilai: NilaiDaftar = {
    displayName: String(formData.get("displayName") ?? ""),
    email: String(formData.get("email") ?? ""),
    whatsappNumber: String(formData.get("whatsappNumber") ?? ""),
  };

  const rlKey = await getRateLimitKey("daftar");
  const rl = await cekRateLimit(rlKey, {
    max: 10,
    windowMs: 60 * 60 * 1000,
    window: "1 h",
  });
  if (!rl.ok) return { error: rl.pesanError, nilai };

  const hasil = skemaDaftar.safeParse({
    displayName: formData.get("displayName"),
    email: formData.get("email"),
    password: formData.get("password"),
    whatsappNumber: formData.get("whatsappNumber"),
  });
  if (!hasil.success) {
    return { error: hasil.error.issues[0].message, nilai };
  }

  // Baca kode referral dari cookie (diset oleh middleware saat mengunjungi ?ref=CODE)
  const cookieStore = await cookies();
  const refCode = cookieStore.get("aff_ref")?.value || undefined;

  const db = getDb();
  const daftar = await registerUser(db, { ...hasil.data, refCode });
  if (!daftar.ok) return { error: daftar.error, nilai };

  // Hapus cookie referral setelah berhasil dipakai
  cookieStore.delete("aff_ref");

  await bootstrapAdmin(db, daftar.user.email);

  // Verifikasi email: kirim tautan bila Resend aktif, jika tidak → auto-verifikasi
  if (verifikasiEmailAktif()) {
    const token = await buatTokenVerifikasi(db, daftar.user.id);
    await kirimEmailVerifikasi(
      daftar.user.email,
      `${appUrl()}/verifikasi-email?token=${token}`,
    );
  } else {
    await tandaiEmailTerverifikasi(db, daftar.user.id);
  }

  await mulaiSesi(daftar.user.id);
  // Klaim grant tertunda: best-effort & idempoten (terulang saat login
  // berikutnya). Jangan gagalkan pendaftaran bila klaim error sesaat.
  try {
    await klaimGrantTertunda(db, daftar.user.id, daftar.user.email);
  } catch {
    /* diabaikan — akan diklaim ulang saat login berikutnya */
  }
  redirect("/selamat-datang");
}

/** Kirim ulang email verifikasi ke pengguna yang sedang masuk. */
export async function kirimUlangVerifikasiAction(): Promise<{
  ok: boolean;
  pesan: string;
}> {
  if (!verifikasiEmailAktif()) {
    return { ok: true, pesan: "Verifikasi email tidak diperlukan." };
  }
  const user = await getCurrentUser();
  if (!user) return { ok: false, pesan: "Kamu belum masuk." };

  const db = getDb();
  const token = await buatTokenVerifikasi(db, user.id);
  const terkirim = await kirimEmailVerifikasi(
    user.email,
    `${appUrl()}/verifikasi-email?token=${token}`,
  );
  return terkirim
    ? { ok: true, pesan: `Email verifikasi dikirim ke ${user.email}.` }
    : { ok: false, pesan: "Gagal mengirim email. Coba lagi nanti." };
}

export async function masukAction(
  _state: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const rlKey = await getRateLimitKey("masuk");
  const rl = await cekRateLimit(rlKey);
  if (!rl.ok) return { error: rl.pesanError };

  const hasil = skemaMasuk.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!hasil.success) {
    return { error: hasil.error.issues[0].message };
  }

  const db = getDb();
  const masuk = await loginUser(db, hasil.data);
  if (!masuk.ok) return { error: masuk.error };

  await bootstrapAdmin(db, masuk.user.email);

  await mulaiSesi(masuk.user.id);
  // Klaim grant tertunda: best-effort & idempoten (terulang saat login
  // berikutnya). Jangan gagalkan login bila klaim error sesaat.
  try {
    await klaimGrantTertunda(db, masuk.user.id, masuk.user.email);
  } catch {
    /* diabaikan — akan diklaim ulang saat login berikutnya */
  }
  redirect("/belajar");
}

export async function keluarAction(): Promise<void> {
  const token = await getSessionCookie();
  if (token) await invalidateSession(getDb(), token);
  await deleteSessionCookie();
  redirect("/");
}
