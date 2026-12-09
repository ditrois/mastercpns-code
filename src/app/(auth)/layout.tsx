import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/server/auth/current-user";

export default async function AuthLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // Pengguna yang sudah masuk tidak perlu melihat formulir daftar/masuk
  const user = await getCurrentUser();
  if (user) redirect("/belajar");

  return (
    <main className="flex flex-1 flex-col">
      <header className="mx-auto w-full max-w-5xl px-6 py-4">
        <Link
          href="/"
          className="text-2xl font-black tracking-tight text-duo-green"
        >
          MasterCPNS
        </Link>
      </header>
      <div className="flex flex-1 items-center justify-center px-6 pb-16">
        {children}
      </div>
    </main>
  );
}
