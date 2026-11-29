import type { Profile } from "@/lib/types/database";

export const HR_PENDING_APPROVAL_PATH = "/hr/pending-approval";
export const HR_APPLICATION_REJECTED_PATH = "/hr/application-rejected";

export function getHrApplicationStatusPath(profile: Profile): string | null {
  if (profile.role !== "candidate" || profile.requested_role !== "hr") {
    return null;
  }

  if (profile.hr_approval_status === "PENDING") {
    return HR_PENDING_APPROVAL_PATH;
  }

  if (profile.hr_approval_status === "REJECTED") {
    return HR_APPLICATION_REJECTED_PATH;
  }

  return null;
}

export function getDashboardPath(profile: Profile): string {
  if (profile.role === "admin") {
    return "/dashboard/admin";
  }

  if (profile.role === "hr") {
    return "/dashboard/hr";
  }

  return getHrApplicationStatusPath(profile) ?? "/dashboard/candidate";
}
