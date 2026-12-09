import { describe, expect, it } from "vitest";
import { GET } from "@/app/api/v1/meta/route";
import { MIN_BUILD } from "@/lib/app-version";

describe("GET /api/v1/meta", () => {
  it("mengembalikan build minimum tanpa autentikasi", async () => {
    const res = await GET(new Request("http://t/api/v1/meta"));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      ok: true,
      data: {
        minBuild: { ios: MIN_BUILD.ios, android: MIN_BUILD.android },
        apiVersion: "v1",
      },
    });
  });
});
