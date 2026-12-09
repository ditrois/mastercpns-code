import { createHash, randomBytes } from "node:crypto";
import type { Page } from "@playwright/test";
import postgres from "postgres";

// Selaras dengan scripts/seed-e2e.ts
export const PENGGUNA_E2E = {
  email: "tester@cpns.test",
  password: "sandi-rahasia1",
  displayName: "Tester",
};

export async function masuk(
  page: Page,
  email = PENGGUNA_E2E.email,
  password = PENGGUNA_E2E.password,
) {
  await page.goto("/masuk");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Kata sandi").fill(password);
  await page.getByRole("button", { name: "Masuk" }).click();
}

/**
 * Daftarkan pengguna unik langsung ke DB; kembalikan emailnya.
 * Mempertahankan kontrak lama: (page, nama?) => Promise<string>.
 *
 * Strategi baru (DB-backed):
 * 1. Insert baris user ke DB via dbUji() — whatsappNumber diisi agar gate
 *    onboarding WA tidak memblokir, passwordHash diisi agar admin bisa ubah
 *    kata sandi via UI admin (nilai awal "hash-palsu" cukup untuk ini).
 * 2. Buat session token, simpan hash-nya ke tabel sessions.
 * 3. Pasang cookie "sesi" di konteks browser Playwright.
 * 4. Navigasi ke /belajar untuk memverifikasi sesi diterima server.
 */
export async function daftarPenggunaBaru(
  page: Page,
  nama = "Peserta",
): Promise<string> {
  const email = `e2e-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@cpns.test`;
  await _daftarDenganEmailInternal(page, email, nama);
  return email;
}

/**
 * Daftarkan pengguna dengan email EKSPLISIT langsung ke DB; kembalikan userId-nya.
 * Dipakai untuk menguji alur klaim grant tertunda (claim-on-signup) saat penerima
 * mendaftar dengan email yang sudah memiliki pending_premium_grants.
 *
 * CATATAN PENTING: Karena fixture ini membuat sesi langsung di DB (bypass
 * daftarAction), hook klaimGrantTertunda TIDAK otomatis dipanggil di sini.
 * Setelah memanggil fungsi ini, test harus memverifikasi klaim melalui DB
 * atau mengakses halaman yang memicu klaim (misalnya /belajar jika server
 * memanggil klaim saat memuat sesi — namun ini bergantung pada implementasi).
 * Lihat dokumentasi task-9-report.md untuk penjelasan lengkap.
 */
export async function daftarDenganEmail(
  page: Page,
  email: string,
  nama = "Penerima",
): Promise<void> {
  await _daftarDenganEmailInternal(page, email, nama);
}

/**
 * Implementasi internal bersama untuk daftarPenggunaBaru dan daftarDenganEmail.
 * Menerima email yang sudah ditentukan oleh pemanggil.
 */
async function _daftarDenganEmailInternal(
  page: Page,
  email: string,
  nama: string,
): Promise<void> {
  const sql = dbUji();

  // 1. Sisipkan pengguna
  const [user] = await sql<{ id: string }[]>`
    INSERT INTO users (email, password_hash, display_name, whatsapp_number)
    VALUES (${email}, ${"hash-palsu"}, ${nama}, ${"081234567890"})
    RETURNING id
  `;

  // 2. Buat dan simpan sesi
  const token = randomBytes(32).toString("base64url");
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  await sql`
    INSERT INTO sessions (id, user_id, expires_at)
    VALUES (${tokenHash}, ${user.id}, ${expiresAt})
  `;

  // 3. Pasang cookie sesi di konteks browser
  await page.context().addCookies([
    {
      name: "sesi",
      value: token,
      url: "http://localhost:3100",
      httpOnly: true,
      sameSite: "Lax",
    },
  ]);

  // 4. Verifikasi sesi diterima
  await page.goto("/belajar");
  await page.waitForURL(/\/belajar/);
}

/**
 * Buka /afiliasi lalu daftar jadi afiliasi hingga dasbor muncul.
 * Tombol "daftar-afiliasi" adalah form server-action; bila diklik sebelum
 * hidrasi, klik bisa hilang → dasbor tak muncul. daftarSebagaiAfiliasi
 * idempoten, jadi aman diklik ulang sebagai fallback.
 */
export async function daftarAfiliasiUI(page: Page) {
  await page.goto("/afiliasi");
  const tombol = page.getByTestId("daftar-afiliasi");
  const dasbor = page.getByText("Dasbor Afiliasi");
  await tombol.click();
  try {
    await dasbor.waitFor({ state: "visible", timeout: 8000 });
  } catch {
    // klik pertama kemungkinan terjadi sebelum hidrasi — coba sekali lagi
    if (await tombol.isVisible().catch(() => false)) {
      await tombol.click();
    }
    await dasbor.waitFor({ state: "visible", timeout: 12000 });
  }
}

// ---- Akses basis data uji langsung (untuk kunci jawaban & manipulasi state)

let _sql: ReturnType<typeof postgres> | undefined;

export function dbUji() {
  if (!_sql) {
    _sql = postgres(
      process.env.TEST_DATABASE_URL ??
        "postgres://postgres:postgres@localhost:5433/cpns_test",
      { max: 2, onnotice: () => {} },
    );
  }
  return _sql;
}

export type KunciPelajaran = {
  lessonId: string;
  /** prompt soal → label opsi terbaik (kunci MCQ / bobot 5 TKP) */
  kunci: Map<string, string>;
};

/**
 * Pelajaran pertama yang terbuka untuk pengguna baru + kunci jawabannya.
 * Jalur belajar interleave dengan urutan TIU → TKP → TWK, jadi node pertama
 * adalah unit pertama TIU (Analogi Verbal).
 */
export async function pelajaranPertama(): Promise<KunciPelajaran> {
  const sql = dbUji();
  const baris = await sql`
    SELECT l.id AS lesson_id, q.prompt, o.label
    FROM units u
    JOIN lessons l ON l.unit_id = u.id
    JOIN lesson_questions lq ON lq.lesson_id = l.id
    JOIN questions q ON q.id = lq.question_id
    JOIN question_options o ON o.question_id = q.id
    WHERE u.category = 'TIU' AND u.order_index = 0 AND l.order_index = 0
      AND (o.is_correct = TRUE OR o.weight = 5)
    ORDER BY lq.order_index
  `;
  const kunci = new Map<string, string>();
  for (const b of baris) kunci.set(b.prompt as string, b.label as string);
  return { lessonId: baris[0].lesson_id as string, kunci };
}

export async function setHati(email: string, hearts: number) {
  const sql = dbUji();
  await sql`
    UPDATE users SET hearts = ${hearts}, hearts_updated_at = NOW()
    WHERE email = ${email}
  `;
}

export async function setPremium(email: string, hari = 30) {
  const sql = dbUji();
  await sql`
    UPDATE users SET premium_until = NOW() + (${hari} * INTERVAL '1 day')
    WHERE email = ${email}
  `;
}

/** Jawab soal yang sedang tampil. benar=false memilih opsi selain kunci. */
export async function jawabSoalTampil(
  page: Page,
  kunci: Map<string, string>,
  benar: boolean,
) {
  const prompt = await page.getByTestId("soal-prompt").innerText();
  const labelKunci = kunci.get(prompt);
  if (!labelKunci) throw new Error(`Kunci tidak ditemukan untuk: ${prompt}`);

  const radios = page.getByRole("radio");
  const jumlah = await radios.count();
  let target = null;
  for (let i = 0; i < jumlah; i++) {
    const teks = await radios.nth(i).innerText();
    const cocok = teks.trim().startsWith(`${labelKunci}.`);
    if (cocok === benar) {
      target = radios.nth(i);
      if (benar) break; // opsi kunci; untuk salah: ambil non-kunci pertama
      break;
    }
  }
  if (!target) throw new Error("Opsi target tidak ditemukan");
  await target.click();
  await page.getByTestId("tombol-periksa").click();
  await page
    .getByTestId("umpan-balik")
    .or(page.getByTestId("hati-habis"))
    .first()
    .waitFor({ timeout: 10000 });
}

export async function lanjut(page: Page) {
  await page.getByRole("button", { name: "Lanjut" }).click();
}
