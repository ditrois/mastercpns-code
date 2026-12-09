import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MasterCPNS — Belajar SKD CPNS",
    short_name: "MasterCPNS",
    description: "Latihan soal TWK, TIU, TKP ala Duolingo. Lolos SKD CPNS dengan cara yang seru!",
    start_url: "/belajar",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#58cc02",
    orientation: "portrait",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
    categories: ["education"],
    lang: "id",
  };
}
