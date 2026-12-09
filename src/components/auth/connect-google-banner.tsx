import { tutupNudgeGoogleAction } from "@/server/actions/connect-google";

export function ConnectGoogleBanner() {
  return (
    <div
      data-testid="connect-google-banner"
      className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3 bg-duo-blue/10 px-4 py-2 text-sm sm:px-6"
    >
      <span className="font-bold text-duo-dark">
        Hubungkan akun Google untuk login lebih cepat tanpa password.
      </span>
      <div className="flex items-center gap-3">
        <a href="/api/auth/google" className="font-bold text-duo-blue" data-testid="banner-connect">
          Hubungkan
        </a>
        <form action={tutupNudgeGoogleAction}>
          <button type="submit" className="font-bold text-duo-muted" data-testid="banner-dismiss">
            Nanti
          </button>
        </form>
      </div>
    </div>
  );
}
