// Microsoft Clarity bootstrap. Ditulis sebagai fungsi murni agar bisa diuji
// unit, lalu di-serialize (`.toString()`) menjadi skrip inline di root layout.

interface ClarityFn {
  (...args: unknown[]): void;
  q?: unknown[];
}

/**
 * Inisialisasi Clarity secara idempoten: memasang antrean `window.clarity` dan
 * meng-inject tag Clarity SATU kali saja. Guard `if (w.clarity) return`
 * mencegah tag ter-inject dobel bila skrip dijalankan lebih dari sekali
 * (SSR + hidrasi) — penyebab error "a[c] is not a function".
 */
export function clarityInit(
  w: { clarity?: ClarityFn },
  d: Document,
  projectId: string,
): void {
  if (w.clarity) return;
  const clarity = function () {
    // eslint-disable-next-line prefer-rest-params
    (clarity.q = clarity.q || []).push(arguments);
  } as ClarityFn;
  w.clarity = clarity;
  const t = d.createElement("script");
  t.async = true;
  t.src = "https://www.clarity.ms/tag/" + projectId;
  const first = d.getElementsByTagName("script")[0];
  first.parentNode?.insertBefore(t, first);
}
