import Link from "next/link";
import { getDb } from "@/db";
import { Button } from "@/components/ui/button";
import { verifikasiEmailDenganToken } from "@/server/services/email-verification";
import { KirimUlangButton } from "./kirim-ulang-button";

export const dynamic = "force-dynamic";

export default async function VerifikasiEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;

  // Ada token → coba verifikasi
  if (token) {
    const hasil = await verifikasiEmailDenganToken(getDb(), token);
    if (hasil.ok) {
      return (
        <Bungkus>
          <h1 className="text-2xl font-black text-duo-green">Email terverifikasi! 🎉</h1>
          <p className="text-duo-muted">Terima kasih. Akun kamu sudah aktif sepenuhnya.</p>
          <Link href="/belajar">
            <Button type="button" data-testid="ke-belajar">Mulai Belajar</Button>
          </Link>
        </Bungkus>
      );
    }
    return (
      <Bungkus>
        <h1 className="text-2xl font-black text-duo-red">Verifikasi gagal</h1>
        <p className="text-duo-muted" data-testid="verif-error">{hasil.pesanError}</p>
        <KirimUlangButton />
      </Bungkus>
    );
  }

  // Tanpa token → halaman tunggu + kirim ulang
  return (
    <Bungkus>
      <h1 className="text-2xl font-black">Cek email kamu 📧</h1>
      <p className="text-duo-muted">
        Kami sudah mengirim tautan verifikasi ke emailmu. Klik tautan itu untuk
        mengaktifkan akun. Belum menerima? Kirim ulang di bawah.
      </p>
      <KirimUlangButton />
    </Bungkus>
  );
}

function Bungkus({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-16">
      <div className="flex w-full max-w-md flex-col items-center gap-4 text-center">
        {children}
      </div>
    </main>
  );
}
