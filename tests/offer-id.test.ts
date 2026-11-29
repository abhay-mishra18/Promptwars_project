import { describe, expect, it } from "vitest";
import { generateUniqueOfferId } from "@/lib/offers/id";

describe("Unique Offer ID Generator", () => {
  it("generates IDs matching OT-YYYY-CODE-TOKEN format", () => {
    const id = generateUniqueOfferId("Acme Technologies Pvt Ltd", 2026);
    expect(id).toMatch(/^OT-2026-ACME-[A-Z2-9]{6}$/);
  });

  it("falls back to CORP for non-alphanumeric company names", () => {
    const id = generateUniqueOfferId("!", 2026);
    expect(id).toMatch(/^OT-2026-CORP-[A-Z2-9]{6}$/);
  });

  it("generates unique tokens across repeated calls", () => {
    const ids = new Set(
      Array.from({ length: 50 }, () => generateUniqueOfferId("OfferTrust", 2026))
    );
    expect(ids.size).toBe(50);
  });
});
