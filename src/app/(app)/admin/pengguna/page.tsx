import { getDb } from "@/db";
import { Button } from "@/components/ui/button";
import {
  beriPremiumAction,
  jadikanAdminAction,
} from "@/server/actions/admin";
import { cariPengguna } from "@/server/services/admin";
import { getCurrentUser } from "@/server/auth/current-user";
import { Pagination } from "@/components/admin/pagination";
import { CabutPremiumButton } from "./cabut-premium-button";
import { HapusPenggunaButton } from "./hapus-pengguna-button";
import { UbahSandiForm } from "./ubah-sandi-form";

export default async function AdminPenggunaPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; hal?: string }>;
}) {
  const { q, hal } = await searchParams;
  const halaman = Number(hal) || 1;
  const [{ pengguna, total, halaman: halIni, totalHalaman }, me] =
    await Promise.all([
      cariPengguna(getDb(), q, halaman),
      getCurrentUser(),
    ]);

  const hrefUntuk = (h: number) => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    p.set("hal", String(h));
    return `/admin/pengguna?${p.toString()}`;
  };

  return (
    <div>
      <h1 className="text-2xl font-black">Pengguna ({total})</h1>

      <form method="GET" className="mt-4 flex gap-2">
        <input
          type="search"
          name="q"
          defaultValue={q ?? ""}
          placeholder="Cari email atau nama…"
          className="flex-1 rounded-2xl border-2 border-duo-gray px-4 py-2 font-semibold outline-none focus:border-duo-blue"
        />
        <Button type="submit" variant="secondary">
          Cari
        </Button>
      </form>

      <ul className="mt-4 flex flex-col gap-2" data-testid="daftar-pengguna">
        {pengguna.map((u) => (
          <li
            key={u.id}
            className="flex flex-wrap items-center gap-3 rounded-2xl border-2 border-duo-gray px-4 py-2 text-sm"
          >
            <div className="flex-1">
              <p className="font-extrabold">
                {u.displayName}
                {u.role === "admin" && (
                  <span className="ml-2 rounded bg-duo-purple px-2 py-0.5 text-xs font-black text-white">
                    ADMIN
                  </span>
                )}
              </p>
              <p className="text-duo-muted">
                {u.email}
                {u.whatsappNumber && (
                  <a
                    href={`https://wa.me/${u.whatsappNumber.replace(/\D/g, "").replace(/^0/, "62")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ml-2 font-bold text-[#25D366]"
                  >
                    WA: {u.whatsappNumber}
                  </a>
                )}
              </p>
              <p className="text-duo-muted">
                bergabung {u.createdAt.toLocaleDateString("id-ID")}
                {u.premiumAktif && u.premiumUntil && (
                  <span
                    className="ml-1 font-bold text-duo-yellow"
                    data-testid={`premium-badge-${u.id}`}
                  >
                    ★ s.d. {u.premiumUntil.toLocaleDateString("id-ID")}
                  </span>
                )}
              </p>
              <p className="text-xs text-duo-muted">
                {u.lastSeenAt
                  ? `terakhir aktif ${u.lastSeenAt.toLocaleString("id-ID")}`
                  : "belum pernah aktif"}
              </p>
            </div>
            <form action={beriPremiumAction}>
              <input type="hidden" name="userId" value={u.id} />
              <input type="hidden" name="hari" value="30" />
              <Button type="submit" variant="secondary" className="px-3 py-1 text-xs">
                +30 hari premium
              </Button>
            </form>
            {u.premiumAktif && (
              <CabutPremiumButton userId={u.id} nama={u.displayName} />
            )}
            {u.role !== "admin" && (
              <form action={jadikanAdminAction}>
                <input type="hidden" name="userId" value={u.id} />
                <Button type="submit" variant="secondary" className="px-3 py-1 text-xs">
                  Jadikan admin
                </Button>
              </form>
            )}
            <UbahSandiForm userId={u.id} nama={u.displayName} />
            {u.role !== "admin" && u.id !== me?.id && (
              <HapusPenggunaButton userId={u.id} nama={u.displayName} />
            )}
          </li>
        ))}
      </ul>

      {pengguna.length === 0 && (
        <p className="mt-4 text-duo-muted" data-testid="pengguna-kosong">
          Tidak ada pengguna.
        </p>
      )}

      <Pagination
        halaman={halIni}
        totalHalaman={totalHalaman}
        hrefUntuk={hrefUntuk}
      />
    </div>
  );
}
