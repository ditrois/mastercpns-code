import { Suspense } from "react";
import { JalurBelajarClient } from "@/components/tree/jalur-belajar-client";

// Client-first: jalur di-render dari cache lokal secara instan lalu direvalidasi
// (lihat JalurBelajarClient). Auth dijaga oleh layout (app). Shell ini ringan
// sehingga navigasi ke /belajar tidak menunggu data server.
export default function BelajarPage() {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex w-full max-w-xl flex-col gap-4">
        <Suspense fallback={null}>
          <JalurBelajarClient />
        </Suspense>
      </div>
    </div>
  );
}
