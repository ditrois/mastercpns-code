import Link from "next/link";
import { GoogleButton } from "@/components/auth/google-button";
import { googleOAuthAktif } from "@/lib/flags";
import { nomorWaAdmin, tautanWa } from "@/lib/wa";
import { MasukForm } from "./masuk-form";

const PESAN_LUPA =
  "Halo admin MasterCPNS, saya lupa kata sandi akun saya. Mohon bantuan untuk reset.";

const PESAN_ERROR: Record<string, string> = {
  google: "Gagal masuk dengan Google. Coba lagi.",
  google_unverified: "Email Google kamu belum terverifikasi. Verifikasi dulu di Google, lalu coba lagi.",
};

export default async function MasukPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const pesanError = error ? PESAN_ERROR[error] : null;

  return (
    <div className="w-full max-w-md text-center">
      <h1 className="mb-6 text-2xl font-black">Masuk</h1>

      {pesanError && (
        <p role="alert" className="mb-4 text-sm font-bold text-duo-red">
          {pesanError}
        </p>
      )}

      {googleOAuthAktif() && (
        <div className="mb-4">
          <GoogleButton label="Masuk dengan Google" />
          <div className="my-4 flex items-center gap-3 text-xs text-duo-muted">
            <span className="h-px flex-1 bg-duo-gray" /> atau <span className="h-px flex-1 bg-duo-gray" />
          </div>
        </div>
      )}

      <MasukForm />

      <p className="mt-4 text-sm text-duo-muted">
        <a
          href={tautanWa(nomorWaAdmin(), PESAN_LUPA)}
          target="_blank"
          rel="noopener noreferrer"
          className="font-bold text-duo-blue"
          data-testid="lupa-password"
        >
          Lupa kata sandi? Chat admin
        </a>
      </p>

      <p className="mt-6 text-sm text-duo-muted">
        Belum punya akun?{" "}
        <Link href="/daftar" className="font-bold text-duo-blue">
          Daftar
        </Link>
      </p>
    </div>
  );
}
