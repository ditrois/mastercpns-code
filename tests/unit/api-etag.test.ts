import { describe, expect, it } from "vitest";
import { etagOf, jsonWithEtag, notModified } from "@/server/api/etag";

describe("ETag", () => {
  it("etag sama untuk body sama, berbeda untuk body berbeda", () => {
    expect(etagOf('{"a":1}')).toBe(etagOf('{"a":1}'));
    expect(etagOf('{"a":1}')).not.toBe(etagOf('{"a":2}'));
  });

  it("etag dikutip sesuai RFC 7232", () => {
    expect(etagOf("x")).toMatch(/^"[a-f0-9]{32}"$/);
  });

  it("notModified() true saat If-None-Match cocok", () => {
    const tag = etagOf("x");
    const req = new Request("http://t/x", { headers: { "if-none-match": tag } });
    expect(notModified(req, tag)).toBe(true);
  });

  it("notModified() false saat header tidak ada atau beda", () => {
    expect(notModified(new Request("http://t/x"), etagOf("x"))).toBe(false);
    const req = new Request("http://t/x", {
      headers: { "if-none-match": '"lain"' },
    });
    expect(notModified(req, etagOf("x"))).toBe(false);
  });

  it("jsonWithEtag() mengembalikan 304 tanpa body saat cocok", async () => {
    const pertama = jsonWithEtag(new Request("http://t/x"), { a: 1 });
    const tag = pertama.headers.get("etag")!;
    const kedua = jsonWithEtag(
      new Request("http://t/x", { headers: { "if-none-match": tag } }),
      { a: 1 },
    );
    expect(kedua.status).toBe(304);
    expect(await kedua.text()).toBe("");
  });

  it("jsonWithEtag() menyetel Cache-Control private", () => {
    const res = jsonWithEtag(new Request("http://t/x"), { a: 1 });
    expect(res.headers.get("cache-control")).toBe("private, no-cache");
  });
});
