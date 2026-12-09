import { ProfilClient } from "./profil-client";

// Client-first (local-first): profil dirender dari cache lokal instan lalu
// direvalidasi. Auth dijaga oleh layout (app).
export default function ProfilPage() {
  return <ProfilClient />;
}
