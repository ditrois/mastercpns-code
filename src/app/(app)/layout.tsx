import { eq } from "drizzle-orm";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { BottomNav } from "@/components/nav/bottom-nav";
import { HamburgerMenu } from "@/components/nav/hamburger-menu";
import { Hud } from "@/components/hud";
import { InstallPrompt } from "@/components/install-prompt";
import { NotificationOnboarder } from "@/components/push/notification-onboarder";
import { IconBook, IconPerson, IconPremium, IconTrophy } from "@/components/icons";
import { ConnectGoogleBanner } from "@/components/auth/connect-google-banner";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { fiturTryoutAktif, googleOAuthAktif } from "@/lib/flags";
import { verifikasiEmailAktif } from "@/lib/email";
import { keluarAction } from "@/server/actions/auth";
import { getCurrentUser } from "@/server/auth/current-user";
import { getHati } from "@/server/services/hearts";
import { butuhLengkapiData } from "@/server/services/onboarding-gate";
import { totalXp } from "@/server/services/xp";
import { catatKunjungan } from "@/server/services/activity";

export default async function AppLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await getCurrentUser();
  if (!user) redirect("/masuk");

  const db = getDb();
  catatKunjungan(db, user.id).catch(() => {});
  const [{ hati, premium }, xp, [baris]] = await Promise.all([
    getHati(db, user.id),
    totalXp(db, user.id),
    db
      .select({
        currentStreak: users.currentStreak,
        emailVerifiedAt: users.emailVerifiedAt,
        whatsappNumber: users.whatsappNumber,
        passwordHash: users.passwordHash,
        googleId: users.googleId,
      })
      .from(users)
      .where(eq(users.id, user.id)),
  ]);

  // Gerbang verifikasi email — hanya aktif bila Resend dikonfigurasi
  if (verifikasiEmailAktif() && baris && baris.emailVerifiedAt === null) {
    redirect("/verifikasi-email");
  }

  // Onboarding hanya untuk akun Google baru (tanpa kata sandi) yang belum
  // punya nomor WhatsApp. Pengguna kata sandi — termasuk akun lama yang baru
  // menautkan Google — tidak pernah digerbang.
  if (
    baris &&
    butuhLengkapiData({
      passwordHash: baris.passwordHash,
      whatsappNumber: baris.whatsappNumber,
    })
  ) {
    redirect("/lengkapi-data");
  }

  const nudgeDitutup = (await cookies()).has("google_nudge_dismissed");
  const tampilkanNudge =
    googleOAuthAktif() && baris && baris.googleId === null && !nudgeDitutup;

  const hamburgerItems = [
    { href: "/latihan", label: "Latihan Kesalahan" },
    { href: "/bantuan", label: "Bantuan & FAQ", testId: "nav-bantuan" },
    { href: "/kode-grup", label: "Kode Grup", testId: "nav-kode-grup" },
    { href: "/afiliasi", label: "Afiliasi", testId: "nav-afiliasi" },
    ...(!premium
      ? [{ href: "/premium", label: "Premium", className: "text-duo-yellow hover:bg-duo-gray/30", testId: "nav-premium-menu" }]
      : []),
    ...(user.role === "admin"
      ? [{ href: "/admin", label: "Admin", className: "text-duo-purple hover:bg-duo-gray/30", testId: "nav-admin" }]
      : []),
    { label: "Keluar" },
  ];

  const bottomNavItems = [
    { href: "/belajar", label: "Belajar", icon: <IconBook /> },
    { href: "/peringkat", label: "Peringkat", icon: <IconTrophy /> },
    { href: "/profil", label: "Profil", icon: <IconPerson /> },
    ...(!premium
      ? [{ href: "/premium", label: "Premium", icon: <IconPremium />, testId: "nav-premium" }]
      : []),
  ];

  return (
    <div className="flex flex-1 flex-col">
      {tampilkanNudge && <ConnectGoogleBanner />}
      <header className="border-b-2 border-duo-gray">
        <div
          className="mx-auto flex w-full max-w-5xl items-center justify-between gap-2 px-3 py-3 sm:px-6"
          data-testid="app-header"
        >
          {/* Logo */}
          <Link
            href="/belajar"
            aria-label="MasterCPNS"
            className="shrink-0 whitespace-nowrap text-xs font-black leading-none tracking-tight text-duo-green min-[360px]:text-sm sm:text-2xl"
            data-testid="app-logo"
          >
            MasterCPNS
          </Link>

          {/* Desktop nav */}
          <nav className="hidden flex-wrap gap-x-4 gap-y-1 text-sm font-bold uppercase tracking-wide md:flex">
            <Link href="/belajar" className="text-duo-blue">
              Belajar
            </Link>
            {fiturTryoutAktif() && (
              <Link href="/tryout" className="text-duo-blue">
                Tryout
              </Link>
            )}
            <Link href="/latihan" className="text-duo-blue">
              Latihan
            </Link>
            <Link href="/peringkat" className="text-duo-blue">
              Peringkat
            </Link>
            <Link href="/profil" className="text-duo-blue">
              Profil
            </Link>
            <Link href="/afiliasi" className="text-duo-blue">
              Afiliasi
            </Link>
            <Link href="/bantuan" className="text-duo-blue">
              Bantuan
            </Link>
            {!premium && (
              <Link
                href="/premium"
                className="text-duo-yellow"
                data-testid="nav-premium"
              >
                Premium
              </Link>
            )}
            {user.role === "admin" && (
              <Link
                href="/admin"
                className="text-duo-purple"
                data-testid="nav-admin"
              >
                Admin
              </Link>
            )}
          </nav>

          {/* Right side */}
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <Hud
              hati={hati}
              runtun={baris?.currentStreak ?? 0}
              xp={xp}
              premium={premium}
            />
            <span className="hidden text-sm font-bold text-duo-muted md:inline">
              {user.displayName}
            </span>
            <form action={keluarAction} className="hidden md:block">
              <button
                type="submit"
                className="text-sm font-bold uppercase tracking-wide text-duo-red"
              >
                Keluar
              </button>
            </form>
            <HamburgerMenu
              items={hamburgerItems}
              keluarAction={keluarAction}
              displayName={user.displayName}
            />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 pb-24 sm:px-6 sm:py-8 md:pb-8">
        {children}
      </main>

      <BottomNav items={bottomNavItems} />
      <InstallPrompt />
      <NotificationOnboarder />
    </div>
  );
}
