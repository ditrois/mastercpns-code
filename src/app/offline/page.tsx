"use client";

export default function OfflinePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-8 text-center font-sans">
      <span className="text-5xl">📵</span>
      <h1 className="text-2xl font-black">Tidak ada koneksi</h1>
      <p className="max-w-sm text-gray-500">
        MasterCPNS membutuhkan internet untuk memuat soal dan menyimpan progresmu.
        Sambungkan kembali dan refresh halaman.
      </p>
      <button
        onClick={() => window.location.reload()}
        className="rounded-2xl border-2 border-gray-200 px-6 py-2 text-sm font-bold"
      >
        Coba lagi
      </button>
    </main>
  );
}
