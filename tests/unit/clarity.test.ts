import { describe, expect, it } from "vitest";
import { clarityInit } from "@/lib/clarity";

type FakeWindow = { clarity?: ((...a: unknown[]) => void) & { q?: unknown[] } };

/** Document palsu yang merekam skrip yang di-inject. */
function fakeDoc() {
  const inserted: { async: boolean; src: string }[] = [];
  const first = {
    parentNode: {
      insertBefore: (node: { async: boolean; src: string }) =>
        inserted.push(node),
    },
  };
  const doc = {
    createElement: () => ({ async: false, src: "" }),
    getElementsByTagName: () => [first],
  } as unknown as Document;
  return { doc, inserted };
}

describe("clarityInit", () => {
  it("meng-inject satu tag saat pertama kali dipanggil", () => {
    const w: FakeWindow = {};
    const { doc, inserted } = fakeDoc();

    clarityInit(w, doc, "abc123");

    expect(typeof w.clarity).toBe("function");
    expect(inserted).toHaveLength(1);
    expect(inserted[0].src).toBe("https://www.clarity.ms/tag/abc123");
    expect(inserted[0].async).toBe(true);
  });

  it("tidak meng-inject dobel walau dipanggil dua kali (fix a[c])", () => {
    const w: FakeWindow = {};
    const { doc, inserted } = fakeDoc();

    clarityInit(w, doc, "abc123");
    clarityInit(w, doc, "abc123");

    expect(inserted).toHaveLength(1);
  });

  it("antrean window.clarity menampung argumen sebelum tag dimuat", () => {
    const w: FakeWindow = {};
    const { doc } = fakeDoc();

    clarityInit(w, doc, "abc123");
    w.clarity?.("set", "tag", 1);

    expect(w.clarity?.q).toHaveLength(1);
  });
});
