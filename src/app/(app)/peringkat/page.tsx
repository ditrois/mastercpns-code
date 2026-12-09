import { Suspense } from "react";
import { PeringkatClient } from "./peringkat-client";

// Client-first (local-first): papan dirender dari cache lokal instan lalu
// direvalidasi. Auth dijaga oleh layout (app).
export default function PeringkatPage() {
  return (
    <Suspense fallback={null}>
      <PeringkatClient />
    </Suspense>
  );
}
