import Link from "next/link";
import { GoogleButton } from "@/components/auth/google-button";
import { googleOAuthAktif } from "@/lib/flags";
import { DaftarForm } from "@/components/auth/daftar-form";

export default function DaftarPage() {
  // Fallback: bila kredensial Google belum diset, tetap tampilkan form lama
  // agar app tidak terkunci sebelum kredensial tersedia.
  if (!googleOAuthAktif()) return <DaftarForm />;

  return (
    <div className="w-full max-w-md text-center">
      <h1 className="mb-2 text-2xl font-black">Buat akunmu</h1>
      <p className="mb-6 text-sm text-duo-muted">
        Daftar cepat dan aman dengan akun Google.
      </p>
      <GoogleButton label="Daftar dengan Google" />
      <p className="mt-6 text-sm text-duo-muted">
        Sudah punya akun?{" "}
        <Link href="/masuk" className="font-bold text-duo-blue">
          Masuk
        </Link>
      </p>
    </div>
  );
}
