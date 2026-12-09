import { redirect } from "next/navigation";
import { getCurrentUser } from "@/server/auth/current-user";
import { LengkapiForm } from "./lengkapi-form";

export default async function LengkapiDataPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/masuk");

  return (
    <div className="w-full max-w-md text-center">
      <h1 className="mb-2 text-2xl font-black">Satu langkah lagi</h1>
      <p className="mb-6 text-sm text-duo-muted">
        Lengkapi nama panggilan &amp; nomor WhatsApp untuk verifikasi pembayaran
        &amp; bantuan admin.
      </p>
      <LengkapiForm namaAwal={user.displayName} />
    </div>
  );
}
