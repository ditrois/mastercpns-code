import Link from "next/link";

/**
 * Navigasi halaman berbasis tautan (tanpa JS klien).
 * `hrefUntuk(halaman)` menyusun URL untuk sebuah nomor halaman, mempertahankan
 * query lain (mis. pencarian/kategori).
 */
export function Pagination({
  halaman,
  totalHalaman,
  hrefUntuk,
}: {
  halaman: number;
  totalHalaman: number;
  hrefUntuk: (halaman: number) => string;
}) {
  if (totalHalaman <= 1) return null;

  return (
    <nav
      className="mt-6 flex items-center justify-center gap-3"
      aria-label="Navigasi halaman"
      data-testid="pagination"
    >
      <Tautan
        aktif={halaman > 1}
        href={hrefUntuk(halaman - 1)}
        testId="hal-sebelumnya"
      >
        ← Sebelumnya
      </Tautan>
      <span
        className="text-sm font-bold text-duo-muted"
        data-testid="hal-info"
      >
        Halaman {halaman} / {totalHalaman}
      </span>
      <Tautan
        aktif={halaman < totalHalaman}
        href={hrefUntuk(halaman + 1)}
        testId="hal-berikutnya"
      >
        Berikutnya →
      </Tautan>
    </nav>
  );
}

function Tautan({
  aktif,
  href,
  testId,
  children,
}: {
  aktif: boolean;
  href: string;
  testId: string;
  children: React.ReactNode;
}) {
  const dasar = "rounded-xl border-2 px-3 py-1.5 text-sm font-bold";
  if (!aktif) {
    return (
      <span
        className={`${dasar} cursor-not-allowed border-duo-gray text-duo-gray`}
        aria-disabled="true"
      >
        {children}
      </span>
    );
  }
  return (
    <Link
      href={href}
      className={`${dasar} border-duo-blue text-duo-blue hover:bg-duo-blue/10`}
      data-testid={testId}
    >
      {children}
    </Link>
  );
}
