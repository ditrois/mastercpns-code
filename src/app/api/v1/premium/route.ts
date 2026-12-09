import { getDb } from "@/db";
import { diskonTahunanPersen, hargaTahunanNormal, PAKET } from "@/lib/harga";
import { route, userDari } from "@/server/api/handler";
import { ok } from "@/server/api/respond";
import { getStatusPremium } from "@/server/services/premium";

export const dynamic = "force-dynamic";

export const GET = route({
  auth: true,
  handler: async (c) => {
    const status = await getStatusPremium(getDb(), userDari(c).id);
    return ok({
      aktif: status.premium,
      sampai: status.sampai?.toISOString() ?? null,
      // Harga web. Harga toko diset terpisah di App Store Connect / Play Console
      // dan bisa berbeda karena tier harga toko bersifat kasar.
      paket: PAKET,
      hargaTahunanNormal: hargaTahunanNormal(),
      diskonTahunanPersen: diskonTahunanPersen(),
      mataUang: "IDR",
    });
  },
});
