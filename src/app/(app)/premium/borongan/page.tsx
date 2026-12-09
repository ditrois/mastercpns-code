import { BoronganForm } from "./borongan-form";

export default function BoronganPage() {
  return (
    <div className="mx-auto w-full max-w-lg">
      <h1 className="mb-2 text-2xl font-black">Beli Premium untuk banyak orang</h1>
      <p className="mb-6 text-sm text-duo-muted">
        Beli 5 lisensi diskon 10%, beli 10 diskon 20%. Tiap penerima bisa pilih
        paket bulanan atau tahunan. Premium otomatis aktif saat penerima masuk
        dengan email tsb.
      </p>
      <BoronganForm />
    </div>
  );
}
