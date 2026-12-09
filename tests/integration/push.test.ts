import { beforeEach, describe, expect, it } from "vitest";
import { users, xpEvents } from "@/db/schema";
import {
  getLanggananUser,
  hapusLangganan,
  hapusSemuaLangganan,
  kirimReminderHarian,
  tambahLangganan,
} from "@/server/services/push";
import { testDb, truncateMutableTables } from "./helpers";

function fakeSub(suffix = "a") {
  return {
    endpoint: `https://push.example.com/sub-${suffix}`,
    p256dh: `p256dh-${suffix}`,
    auth: `auth-${suffix}`,
  };
}

async function buatPengguna(nama = "Pengguna") {
  const db = testDb();
  const [user] = await db
    .insert(users)
    .values({
      email: `push-${Math.random().toString(36).slice(2)}@cpns.test`,
      passwordHash: "hash-palsu",
      displayName: nama,
    })
    .returning();
  return user;
}

beforeEach(async () => {
  await truncateMutableTables(testDb());
});

describe("tambahLangganan", () => {
  it("menyimpan langganan baru", async () => {
    const db = testDb();
    const user = await buatPengguna();
    await tambahLangganan(db, user.id, fakeSub());
    const hasil = await getLanggananUser(db, user.id);
    expect(hasil).toHaveLength(1);
    expect(hasil[0].endpoint).toBe("https://push.example.com/sub-a");
  });

  it("idempoten — endpoint duplikat diabaikan", async () => {
    const db = testDb();
    const user = await buatPengguna();
    await tambahLangganan(db, user.id, fakeSub());
    await tambahLangganan(db, user.id, fakeSub()); // same endpoint
    const hasil = await getLanggananUser(db, user.id);
    expect(hasil).toHaveLength(1);
  });

  it("satu user bisa punya beberapa langganan", async () => {
    const db = testDb();
    const user = await buatPengguna();
    await tambahLangganan(db, user.id, fakeSub("x"));
    await tambahLangganan(db, user.id, fakeSub("y"));
    const hasil = await getLanggananUser(db, user.id);
    expect(hasil).toHaveLength(2);
  });
});

describe("hapusLangganan", () => {
  it("menghapus langganan berdasarkan endpoint", async () => {
    const db = testDb();
    const user = await buatPengguna();
    await tambahLangganan(db, user.id, fakeSub("p"));
    await tambahLangganan(db, user.id, fakeSub("q"));
    await hapusLangganan(db, user.id, fakeSub("p").endpoint);
    const hasil = await getLanggananUser(db, user.id);
    expect(hasil).toHaveLength(1);
    expect(hasil[0].p256dh).toBe("p256dh-q");
  });

  it("tidak error bila endpoint tidak ditemukan", async () => {
    const db = testDb();
    const user = await buatPengguna();
    await expect(
      hapusLangganan(db, user.id, "https://tidak-ada.example.com"),
    ).resolves.toBeUndefined();
  });
});

describe("hapusSemuaLangganan", () => {
  it("menghapus semua langganan milik pengguna", async () => {
    const db = testDb();
    const user = await buatPengguna();
    await tambahLangganan(db, user.id, fakeSub("a"));
    await tambahLangganan(db, user.id, fakeSub("b"));
    await hapusSemuaLangganan(db, user.id);
    const hasil = await getLanggananUser(db, user.id);
    expect(hasil).toHaveLength(0);
  });

  it("tidak menghapus langganan user lain", async () => {
    const db = testDb();
    const u1 = await buatPengguna("A");
    const u2 = await buatPengguna("B");
    await tambahLangganan(db, u1.id, fakeSub("r"));
    await tambahLangganan(db, u2.id, fakeSub("s"));
    await hapusSemuaLangganan(db, u1.id);
    const hasil = await getLanggananUser(db, u2.id);
    expect(hasil).toHaveLength(1);
  });
});

describe("kirimReminderHarian", () => {
  it("melaporkan jumlah pengguna yang belum belajar hari ini", async () => {
    const db = testDb();
    const user = await buatPengguna();
    await tambahLangganan(db, user.id, fakeSub());
    // Tidak ada xpEvents → user belum belajar
    const hasil = await kirimReminderHarian(db, new Date());
    expect(hasil.dikirim).toBe(1);
  });

  it("mengabaikan pengguna yang sudah belajar hari ini", async () => {
    const db = testDb();
    const user = await buatPengguna();
    await tambahLangganan(db, user.id, fakeSub());
    // Masukkan event XP hari ini
    await db.insert(xpEvents).values({
      userId: user.id,
      amount: 10,
      source: "lesson",
    });
    const hasil = await kirimReminderHarian(db, new Date());
    expect(hasil.dikirim).toBe(0);
  });

  it("mengembalikan 0 bila tidak ada pengguna dengan langganan", async () => {
    const db = testDb();
    const hasil = await kirimReminderHarian(db, new Date());
    expect(hasil.dikirim).toBe(0);
  });
});
