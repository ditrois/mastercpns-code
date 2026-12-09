/**
 * Orkestrasi toggle langganan notifikasi dengan pembaruan optimistik.
 *
 * Sebelumnya toggle baru berpindah secara visual SETELAH seluruh alur
 * langganan selesai (minta izin → service worker → pushManager.subscribe →
 * server action), sehingga menghidupkan terasa lambat/tak responsif — beda
 * dengan mematikan yang cepat. Di sini toggle dibalik optimistik lebih dulu,
 * lalu dikembalikan bila gagal atau izin ditolak.
 */
export type ToggleLanggananDeps = {
  /** Status langganan saat ini (sebelum toggle). */
  subscribed: boolean;
  /** Set status visual (optimistik). */
  setOptimistik: (v: boolean) => void;
  /** Aktifkan langganan. Kembalikan true bila benar-benar berlangganan
   *  (mis. false jika izin notifikasi ditolak pengguna). */
  aktifkan: () => Promise<boolean>;
  /** Matikan langganan. */
  matikan: () => Promise<void>;
  /** Dipanggil bila terjadi error. */
  onError: (e: unknown) => void;
};

export async function jalankanToggle(deps: ToggleLanggananDeps): Promise<void> {
  const target = !deps.subscribed;
  // Balik toggle seketika agar terasa responsif.
  deps.setOptimistik(target);
  try {
    if (target) {
      const ok = await deps.aktifkan();
      // Izin ditolak / tidak jadi berlangganan → kembalikan ke mati.
      if (!ok) deps.setOptimistik(false);
    } else {
      await deps.matikan();
    }
  } catch (e) {
    // Kembalikan ke keadaan semula bila gagal.
    deps.setOptimistik(deps.subscribed);
    deps.onError(e);
  }
}
