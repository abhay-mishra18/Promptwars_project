import { describe, expect, it } from "vitest";
import {
  offerCreateSchema,
  offerReviewSchema,
  profileUpdateSchema,
  registerSchema,
} from "@/lib/validation/schemas";

describe("Server-side Zod Validation Schemas", () => {
  it("prevents self-registration as admin and requires companyName for HR", () => {
    const adminAttempt = registerSchema.safeParse({
      fullName: "Bad Actor",
      email: "bad@example.com",
      password: "Password123!",
      role: "admin",
    });
    expect(adminAttempt.success).toBe(false);

    const hrMissingCompany = registerSchema.safeParse({
      fullName: "HR User",
      email: "hr@example.com",
      password: "Password123!",
      role: "hr",
      companyName: "",
    });
    expect(hrMissingCompany.success).toBe(false);

    const validCandidate = registerSchema.safeParse({
      fullName: "Candidate User",
      email: "CANDIDATE@EXAMPLE.COM",
      password: "Password123!",
      role: "candidate",
    });
    expect(validCandidate.success).toBe(true);
    if (validCandidate.success) {
      expect(validCandidate.data.email).toBe("candidate@example.com");
    }

    // Reproduces browser FormData where companyName input is not rendered for candidates
    const candidateFormDataNull = registerSchema.safeParse({
      fullName: "Candidate User",
      email: "candidate@example.com",
      password: "Password123!",
      role: "candidate",
      companyName: null,
    });
    expect(candidateFormDataNull.success).toBe(true);

    const validHr = registerSchema.safeParse({
      fullName: "HR User",
      email: "hr@acme.com",
      password: "Password123!",
      role: "hr",
      companyName: "Acme Technologies",
    });
    expect(validHr.success).toBe(true);
  });

  it("validates offer creation payload strictly", () => {
    const invalidCtc = offerCreateSchema.safeParse({
      companyName: "Acme",
      roleTitle: "Engineer",
      location: "Bengaluru",
      ctcAnnual: -500,
      joiningDate: "2026-12-01",
    });
    expect(invalidCtc.success).toBe(false);

    const invalidDate = offerCreateSchema.safeParse({
      companyName: "Acme",
      roleTitle: "Engineer",
      location: "Bengaluru",
      ctcAnnual: 1200000,
      joiningDate: "01-12-2026",
    });
    expect(invalidDate.success).toBe(false);

    const validOffer = offerCreateSchema.safeParse({
      companyName: "Acme Corp",
      hrEmail: "hr@acme.com",
      roleTitle: "Software Engineer",
      location: "Bengaluru",
      ctcAnnual: "1200000",
      joiningDate: "2026-12-01",
    });
    expect(validOffer.success).toBe(true);
  });

  it("only accepts VERIFIED or REJECTED for HR offer review", () => {
    const pendingAttempt = offerReviewSchema.safeParse({
      offerId: "550e8400-e29b-41d4-a716-446655440000",
      status: "PENDING_VERIFICATION",
    });
    expect(pendingAttempt.success).toBe(false);

    const validReview = offerReviewSchema.safeParse({
      offerId: "550e8400-e29b-41d4-a716-446655440000",
      status: "VERIFIED",
      verificationNotes: "Verified against HRIS",
    });
    expect(validReview.success).toBe(true);
  });

  it("validates profile updates", () => {
    const shortName = profileUpdateSchema.safeParse({
      fullName: "A",
    });
    expect(shortName.success).toBe(false);
  });
});
