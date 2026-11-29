import { describe, expect, it } from "vitest";
import { getSafeRedirectPath } from "@/lib/auth/redirect";

describe("safe post-login redirects", () => {
  it("preserves a same-origin path, query, and fragment", () => {
    expect(
      getSafeRedirectPath("/dashboard/candidate?tab=offers#recent")
    ).toBe("/dashboard/candidate?tab=offers#recent");
  });

  it.each([
    "https://example.com",
    "//example.com",
    "/\\example.com",
    "/auth/login",
    "/auth/register",
    "/auth/callback",
    "",
  ])("falls back for unsafe or looping destination %s", (destination) => {
    expect(getSafeRedirectPath(destination)).toBe("/dashboard");
  });
});
