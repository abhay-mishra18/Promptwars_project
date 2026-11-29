import type { Offer, Profile, UserRole } from "@/lib/types/database";

/**
 * Pure authorization checks that mirror database RLS rules.
 * Used as defense-in-depth in server actions and route handlers.
 */
export function canAccessDashboardRole(
  userRole: UserRole,
  requiredRoles: readonly UserRole[]
): boolean {
  return requiredRoles.includes(userRole);
}

export function canCandidateSubmitOffer(profile: Pick<Profile, "role">): boolean {
  return profile.role === "candidate";
}

export function canHrReviewOffer(
  reviewer: Pick<Profile, "role" | "company_name" | "email">,
  offer: Pick<Offer, "company_name" | "hr_email">
): boolean {
  if (reviewer.role === "admin") {
    return true;
  }

  if (reviewer.role !== "hr") {
    return false;
  }

  const companyMatches =
    Boolean(reviewer.company_name?.trim()) &&
    reviewer.company_name!.trim().toLowerCase() ===
      offer.company_name.trim().toLowerCase();

  const hrEmailMatches =
    Boolean(offer.hr_email?.trim()) &&
    offer.hr_email!.trim().toLowerCase() === reviewer.email.trim().toLowerCase();

  return companyMatches || hrEmailMatches;
}

export function canViewOffer(
  viewer: Pick<Profile, "id" | "role" | "company_name" | "email">,
  offer: Pick<Offer, "candidate_id" | "company_name" | "hr_email">
): boolean {
  if (viewer.role === "admin") {
    return true;
  }

  if (viewer.id === offer.candidate_id) {
    return true;
  }

  if (viewer.role === "hr") {
    return canHrReviewOffer(viewer, offer);
  }

  return false;
}
