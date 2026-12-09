import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/server/auth/current-user";

type MenuItem = { href: string; nama: string; testid?: string };

const MENU: MenuItem[] = [
  { href: "/admin", nama: "Ringkasan" },
  { href: "/admin/pembayaran", nama: "Pembayaran" },
  { href: "/admin/pengguna", nama: "Pengguna" },
  { href: "/admin/borongan", nama: "Pesanan Borongan", testid: "nav-admin-borongan" },
  { href: "/admin/premium-akan-berakhir", nama: "Mau Berakhir" },
  { href: "/admin/premium-berakhir", nama: "Sudah Berakhir" },
  { href: "/admin/soal", nama: "Soal" },
  { href: "/admin/lisensi-grup", nama: "Lisensi Grup" },
  { href: "/admin/afiliasi", nama: "Afiliasi" },
];

export default async function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await getCurrentUser();
  if (!user) redirect("/masuk");
  if (user.role !== "admin") redirect("/belajar");

  return (
    <div className="flex flex-col gap-6">
      <nav
        aria-label="Menu admin"
        className="flex flex-wrap gap-2 rounded-2xl border-2 border-duo-gray p-2"
        data-testid="menu-admin"
      >
        {MENU.map((m) => (
          <Link
            key={m.href}
            href={m.href}
            className="rounded-xl px-3 py-1 text-sm font-black uppercase tracking-wide text-duo-blue hover:bg-duo-gray/30"
            data-testid={m.testid}
          >
            {m.nama}
          </Link>
        ))}
      </nav>
      {children}
    </div>
  );
}
