import { redirect } from "next/navigation";
import { fiturTryoutAktif } from "@/lib/flags";

// Menjaga seluruh rute /tryout* saat fitur disembunyikan
export default function TryoutLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  if (!fiturTryoutAktif()) redirect("/belajar");
  return children;
}
