import { expect, test, type APIRequestContext } from "@playwright/test";

const BASE = "/api/v1";

/**
 * API seluler hanya menyediakan masuk lewat Google. Server e2e berjalan dengan
 * E2E_FAKE_GOOGLE=1, yang membuat `idToken` boleh berisi JSON profil sehingga
 * tiap tes mendapat akun sendiri tanpa mengubah env server.
 */
function idTokenPalsu(): string {
  const nonce = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return JSON.stringify({
    sub: `google-${nonce}`,
    email: `api-${nonce}@cpns.test`,
    emailVerified: true,
    name: "Pengguna API",
  });
}

/** Masuk lewat Google dan kembalikan header Authorization siap pakai. */
async function masukGoogle(
  request: APIRequestContext,
): Promise<Record<string, string>> {
  const res = await request.post(`${BASE}/auth/google`, {
    data: { idToken: idTokenPalsu() },
  });
  expect(res.status()).toBe(201);
  const token = (await res.json()).data.token as string;
  return { authorization: `Bearer ${token}` };
}

test.describe("API v1 sebagai kotak hitam", () => {
  test("meta tersedia tanpa autentikasi", async ({ request }) => {
    const res = await request.get(`${BASE}/meta`);
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.ok).toBe(true);
    expect(body.data.apiVersion).toBe("v1");
    expect(body.data.minBuild.ios).toMatch(/^\d+\.\d+\.\d+$/);
  });

  test("endpoint terlindungi menolak tanpa token", async ({ request }) => {
    const res = await request.get(`${BASE}/me`);
    expect(res.status()).toBe(401);
    expect((await res.json()).error.code).toBe("TIDAK_TERAUTENTIKASI");
  });

  test("tidak ada endpoint masuk dengan kata sandi", async ({ request }) => {
    // Masuk hanya lewat Google — route ini sengaja tidak ada
    for (const jalur of ["/auth/login", "/auth/register"]) {
      const res = await request.post(`${BASE}${jalur}`, {
        data: { email: "budi@cpns.test", password: "sandi-rahasia1" },
      });
      expect(res.status()).toBe(404);
    }
  });

  test("masuk Google menandai pengguna baru dan perlu lengkapi data", async ({
    request,
  }) => {
    const res = await request.post(`${BASE}/auth/google`, {
      data: { idToken: idTokenPalsu() },
    });
    expect(res.status()).toBe(201);
    const { data } = await res.json();
    expect(data.baru).toBe(true);
    expect(typeof data.token).toBe("string");

    const lengkapi = await request.post(`${BASE}/me/onboarding`, {
      headers: { authorization: `Bearer ${data.token}` },
      data: { whatsappNumber: "628123456789" },
    });
    expect(lengkapi.status()).toBe(200);
    expect((await lengkapi.json()).data.butuhLengkapiData).toBe(false);
  });

  test("alur lengkap: masuk → jalur → jawab → selesai → xp bertambah", async ({
    request,
  }) => {
    const headers = await masukGoogle(request);

    const awal = await request.get(`${BASE}/me`, { headers });
    expect((await awal.json()).data.xp).toBe(0);

    const jalur = await request.get(`${BASE}/learn/paths?kategori=TWK`, {
      headers,
    });
    expect(jalur.status()).toBe(200);
    const unit = (await jalur.json()).data.units[0];
    const lessonId = unit.pelajaran[0].id as string;

    const pelajaran = await request.get(`${BASE}/learn/lessons/${lessonId}`, {
      headers,
    });
    expect(pelajaran.status()).toBe(200);
    const soal = (await pelajaran.json()).data.soal[0];
    const benar = soal.options.find(
      (o: { isCorrect: boolean | null }) => o.isCorrect,
    );

    const jawab = await request.post(`${BASE}/learn/answers`, {
      headers,
      data: { questionId: soal.id, optionId: benar.id, mode: "pelajaran" },
    });
    expect(jawab.status()).toBe(200);
    expect((await jawab.json()).data.benar).toBe(true);

    const selesai = await request.post(
      `${BASE}/learn/lessons/${lessonId}/complete`,
      { headers, data: { benarPercobaanPertama: 5 } },
    );
    expect(selesai.status()).toBe(200);
    expect((await selesai.json()).data.xp).toBeGreaterThan(0);

    const akhir = await request.get(`${BASE}/me`, { headers });
    expect((await akhir.json()).data.xp).toBeGreaterThan(0);
  });

  test("ETag menghasilkan 304 pada permintaan kedua", async ({ request }) => {
    const headers = await masukGoogle(request);

    const pertama = await request.get(`${BASE}/learn/paths?kategori=TIU`, {
      headers,
    });
    const etag = pertama.headers()["etag"];
    expect(etag).toBeTruthy();

    const kedua = await request.get(`${BASE}/learn/paths?kategori=TIU`, {
      headers: { ...headers, "if-none-match": etag },
    });
    expect(kedua.status()).toBe(304);
  });

  test("analitik menolak pengguna gratis dengan 403", async ({ request }) => {
    const headers = await masukGoogle(request);
    const res = await request.get(`${BASE}/analytics`, { headers });
    expect(res.status()).toBe(403);
    expect((await res.json()).error.code).toBe("BUTUH_PREMIUM");
  });

  test("logout mencabut token", async ({ request }) => {
    const headers = await masukGoogle(request);
    expect(
      (await request.post(`${BASE}/auth/logout`, { headers })).status(),
    ).toBe(200);
    expect((await request.get(`${BASE}/me`, { headers })).status()).toBe(401);
  });
});
