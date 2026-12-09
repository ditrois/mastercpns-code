import type { Metadata, Viewport } from "next";
import { Nunito } from "next/font/google";
import Script from "next/script";
import { PwaRegister } from "@/components/pwa-register";
import { clarityInit } from "@/lib/clarity";
import "./globals.css";

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
  weight: ["400", "600", "700", "800", "900"],
});

const SITE_URL = "https://www.mastercpns.com";
const OG_IMAGE = `${SITE_URL}/og-image.png`;

export const metadata: Metadata = {
  title: "MasterCPNS — Belajar SKD CPNS Seperti Bermain",
  description:
    "Latihan soal TWK, TIU, dan TKP ala Duolingo: pelajaran singkat, XP, runtun harian, dan simulasi SKD lengkap.",
  manifest: "/manifest.webmanifest",
  metadataBase: new URL(SITE_URL),
  openGraph: {
    type: "website",
    siteName: "MasterCPNS",
    title: "Belajar SKD CPNS seperti main game",
    description:
      "TWK, TIU, dan TKP dalam pelajaran singkat 5 menit. Kumpulkan XP, jaga runtun harian, dan kuasai seluruh materi SKD.",
    url: SITE_URL,
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "MasterCPNS — Belajar SKD CPNS seperti main game" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Belajar SKD CPNS seperti main game",
    description:
      "TWK, TIU, dan TKP dalam pelajaran singkat 5 menit. Kumpulkan XP, jaga runtun harian, dan kuasai seluruh materi SKD.",
    images: [OG_IMAGE],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "MasterCPNS",
  },
  icons: {
    icon: [
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#58cc02",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${nunito.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
        <PwaRegister />
        {children}
        {/* id must NOT be "clarity" — an element#clarity clobbers window.clarity
            (becomes the <script> element), breaking Clarity init. */}
        <Script id="ms-clarity" strategy="afterInteractive">{`(${clarityInit.toString()})(window,document,"xhaselyw9d")`}</Script>
      </body>
    </html>
  );
}
