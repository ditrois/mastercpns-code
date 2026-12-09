import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import { DELETE as hapusPerangkatRoute } from "@/app/api/v1/push/devices/[token]/route";
import { POST as daftarPerangkat } from "@/app/api/v1/push/devices/route";
import { pushDevices } from "@/db/schema";
import { sesiUji, testDb, truncateMutableTables } from "./helpers";

const TOKEN_EXPO = "ExponentPushToken[abc123XYZ]";

const daftar = () => sesiUji(testDb());

function reqDaftarPerangkat(token: string, body: unknown) {
  return new Request("http://t/api/v1/push/devices", {
    method: "POST",
    headers: {
      authorization: `Bearer ${token}`,
      "content-type": "application/json",
    },
    body: JSON.stringify(body),
  });
}

describe("route perangkat push", () => {
  beforeEach(async () => {
    await truncateMutableTables(testDb());
  });

  it("mendaftarkan perangkat (201) dan idempoten saat diulang", async () => {
    const { token, userId } = await daftar();
    const buat = () =>
      daftarPerangkat(
        reqDaftarPerangkat(token, {
          expoToken: TOKEN_EXPO,
          platform: "android",
        }),
      );
    expect((await buat()).status).toBe(201);
    expect((await buat()).status).toBe(201);

    const baris = await testDb()
      .select()
      .from(pushDevices)
      .where(eq(pushDevices.userId, userId));
    expect(baris.length).toBe(1);
    expect(baris[0].platform).toBe("android");
  });

  it("menolak token Expo berformat salah dengan 400", async () => {
    const { token } = await daftar();
    const res = await daftarPerangkat(
      reqDaftarPerangkat(token, {
        expoToken: "fcm:bukan-expo",
        platform: "ios",
      }),
    );
    expect(res.status).toBe(400);
  });

  it("menolak platform tak dikenal dengan 400", async () => {
    const { token } = await daftar();
    const res = await daftarPerangkat(
      reqDaftarPerangkat(token, {
        expoToken: TOKEN_EXPO,
        platform: "windows",
      }),
    );
    expect(res.status).toBe(400);
  });

  it("menghapus perangkat", async () => {
    const { token, userId } = await daftar();
    await daftarPerangkat(
      reqDaftarPerangkat(token, { expoToken: TOKEN_EXPO, platform: "ios" }),
    );
    const res = await hapusPerangkatRoute(
      new Request(
        `http://t/api/v1/push/devices/${encodeURIComponent(TOKEN_EXPO)}`,
        { method: "DELETE", headers: { authorization: `Bearer ${token}` } },
      ),
      { params: Promise.resolve({ token: encodeURIComponent(TOKEN_EXPO) }) },
    );
    expect(res.status).toBe(200);
    const baris = await testDb()
      .select()
      .from(pushDevices)
      .where(eq(pushDevices.userId, userId));
    expect(baris.length).toBe(0);
  });

  it("menolak pendaftaran tanpa token bearer dengan 401", async () => {
    const res = await daftarPerangkat(
      new Request("http://t/api/v1/push/devices", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ expoToken: TOKEN_EXPO, platform: "ios" }),
      }),
    );
    expect(res.status).toBe(401);
  });
});
