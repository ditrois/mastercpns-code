import { redirect } from "next/navigation";
import { getCurrentUser } from "@/server/auth/current-user";

export default async function OnboardingLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await getCurrentUser();
  if (!user) redirect("/masuk");
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center p-4">
      {children}
    </div>
  );
}
