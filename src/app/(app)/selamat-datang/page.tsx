import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { IconBook, IconFlame, IconHeart, IconParty, IconTrophy } from "@/components/icons";
import { getCurrentUser } from "@/server/auth/current-user";

const LANGKAH = [
  {
    ikon: <IconBook className="h-7 w-7 text-duo-blue" />,
    judul: "Pelajaran singkat",
    deskripsi:
      "Setiap sesi berisi 5 soal. Jawab dengan benar untuk kumpulkan XP dan lanjut ke pelajaran berikutnya.",
  },
  {
    ikon: <IconHeart className="h-7 w-7 text-duo-red" />,
    judul: "Jaga hatimu",
    deskripsi:
      "Kamu punya 3 hati. Jawab salah = hati berkurang. Hati pulih 1 jam sekali, atau upgrade ke Premium untuk hati tak terbatas.",
  },
  {
    ikon: <IconFlame className="h-7 w-7 text-duo-orange" />,
    judul: "Bangun runtun harian",
    deskripsi:
      "Belajar tiap hari untuk menjaga streak. Semakin panjang runtun, semakin banyak bonus XP.",
  },
  {
    ikon: <IconTrophy className="h-7 w-7 text-duo-yellow" />,
    judul: "Bersaing di papan peringkat",
    deskripsi:
      "Lihat posisimu di antara pengguna lain. Papan peringkat diperbarui setiap bulan.",
  },
];

export default async function SelamatDatangPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/masuk");

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col items-center gap-8 py-8 text-center">
      <div>
        <IconParty className="h-16 w-16 text-duo-yellow" />
        <h1 className="mt-3 text-3xl font-black">
          Selamat datang, {user.displayName.split(" ")[0]}!
        </h1>
        <p className="mt-2 text-duo-muted">
          Ini cara kerja MasterCPNS — butuh 1 menit untuk paham.
        </p>
      </div>

      <div className="flex w-full flex-col gap-4 text-left">
        {LANGKAH.map((l, i) => (
          <div
            key={i}
            className="flex gap-4 rounded-3xl border-2 border-duo-gray p-5"
          >
            <span className="mt-0.5 shrink-0">{l.ikon}</span>
            <div>
              <h2 className="font-black">{l.judul}</h2>
              <p className="mt-0.5 text-sm text-duo-muted">{l.deskripsi}</p>
            </div>
          </div>
        ))}
      </div>

      <Link href="/belajar" className="w-full">
        <Button className="w-full text-base">Mulai Belajar →</Button>
      </Link>
    </div>
  );
}
