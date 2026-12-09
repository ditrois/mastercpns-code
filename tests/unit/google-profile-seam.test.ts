import { afterEach, describe, expect, it } from "vitest";
import { ambilProfilGoogle } from "@/server/auth/google-profile";

afterEach(() => {
  delete process.env.E2E_FAKE_GOOGLE;
  delete process.env.E2E_FAKE_GOOGLE_PROFILE;
});

describe("ambilProfilGoogle test seam", () => {
  it("mengembalikan profil palsu dari env saat E2E_FAKE_GOOGLE=1", async () => {
    process.env.E2E_FAKE_GOOGLE = "1";
    process.env.E2E_FAKE_GOOGLE_PROFILE = JSON.stringify({
      sub: "seam-sub", email: "seam@cpns.test", emailVerified: true, name: "Seam",
    });
    const p = await ambilProfilGoogle("ignored", "ignored");
    expect(p.sub).toBe("seam-sub");
    expect(p.email).toBe("seam@cpns.test");
  });
});
