import { describe, expect, it } from "vitest";
import {
  canAccessDashboardRole,
  canCandidateSubmitOffer,
  canHrReviewOffer,
  canViewOffer,
} from "@/lib/auth/authorization";

describe("Role & Offer Authorization Boundaries", () => {
  it("enforces dashboard role access", () => {
    expect(canAccessDashboardRole("candidate", ["candidate"])).toBe(true);
    expect(canAccessDashboardRole("candidate", ["hr", "admin"])).toBe(false);
    expect(canAccessDashboardRole("hr", ["hr", "admin"])).toBe(true);
    expect(canAccessDashboardRole("admin", ["admin"])).toBe(true);
  });

  it("allows only candidates to submit offers", () => {
    expect(canCandidateSubmitOffer({ role: "candidate" })).toBe(true);
    expect(canCandidateSubmitOffer({ role: "hr" })).toBe(false);
    expect(canCandidateSubmitOffer({ role: "admin" })).toBe(false);
  });

  it("scopes HR offer review to matching company name or HR email", () => {
    const offer = {
      company_name: "Acme Technologies",
      hr_email: "recruiter@acme.com",
    };

    expect(
      canHrReviewOffer(
        { role: "hr", company_name: "acme technologies", email: "other@acme.com" },
        offer
      )
    ).toBe(true);

    expect(
      canHrReviewOffer(
        { role: "hr", company_name: "Other Corp", email: "recruiter@acme.com" },
        offer
      )
    ).toBe(true);

    expect(
      canHrReviewOffer(
        { role: "hr", company_name: "Evil Corp", email: "hr@evil.com" },
        offer
      )
    ).toBe(false);

    expect(
      canHrReviewOffer(
        { role: "candidate", company_name: "Acme Technologies", email: "cand@mail.com" },
        offer
      )
    ).toBe(false);

    expect(
      canHrReviewOffer(
        { role: "admin", company_name: null, email: "admin@offertrust.in" },
        offer
      )
    ).toBe(true);
  });

  it("prevents IDOR across candidates while allowing owner, scoped HR, and admin", () => {
    const offer = {
      candidate_id: "cand-1",
      company_name: "Acme Technologies",
      hr_email: "hr@acme.com",
    };

    expect(
      canViewOffer(
        { id: "cand-1", role: "candidate", company_name: null, email: "a@b.com" },
        offer
      )
    ).toBe(true);

    expect(
      canViewOffer(
        { id: "cand-2", role: "candidate", company_name: null, email: "c@d.com" },
        offer
      )
    ).toBe(false);

    expect(
      canViewOffer(
        { id: "hr-1", role: "hr", company_name: "Acme Technologies", email: "x@acme.com" },
        offer
      )
    ).toBe(true);

    expect(
      canViewOffer(
        { id: "hr-2", role: "hr", company_name: "Other Corp", email: "y@other.com" },
        offer
      )
    ).toBe(false);

    expect(
      canViewOffer(
        { id: "admin-1", role: "admin", company_name: null, email: "admin@ot.in" },
        offer
      )
    ).toBe(true);
  });
});
