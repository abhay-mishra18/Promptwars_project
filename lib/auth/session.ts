import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getSupabaseConfig } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Profile, UserRole } from "@/lib/types/database";
import { canAccessDashboardRole } from "@/lib/auth/authorization";
import {
  getHrApplicationStatusPath,
  HR_APPLICATION_REJECTED_PATH,
  HR_PENDING_APPROVAL_PATH,
} from "@/lib/auth/routing";

export interface SessionContext {
  configured: boolean;
  userId: string | null;
  profile: Profile | null;
  profileError: string | null;
}

export async function getSessionContext(): Promise<SessionContext> {
  await connection();

  const { isConfigured } = getSupabaseConfig();
  if (!isConfigured) {
    return {
      configured: false,
      userId: null,
      profile: null,
      profileError: null,
    };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      configured: true,
      userId: null,
      profile: null,
      profileError: null,
    };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle<Profile>();

  return {
    configured: true,
    userId: user.id,
    profile: profile ?? null,
    profileError: profileError?.message ?? null,
  };
}

export async function requireAuthenticatedProfile(
  allowedRoles?: readonly UserRole[]
): Promise<Profile> {
  const session = await getSessionContext();

  if (!session.configured) {
    redirect("/setup");
  }

  if (!session.userId) {
    redirect("/auth/login");
  }

  if (!session.profile) {
    redirect("/setup?reason=profile_missing");
  }

  if (allowedRoles?.includes("candidate")) {
    const hrApplicationPath = getHrApplicationStatusPath(session.profile);
    if (hrApplicationPath) {
      redirect(hrApplicationPath);
    }
  }

  if (allowedRoles && !canAccessDashboardRole(session.profile.role, allowedRoles)) {
    redirect("/dashboard");
  }

  return session.profile;
}

export async function requireHrApplicantStatus(
  status: "PENDING" | "REJECTED"
): Promise<Profile> {
  const profile = await requireAuthenticatedProfile();
  const expectedPath =
    status === "PENDING"
      ? HR_PENDING_APPROVAL_PATH
      : HR_APPLICATION_REJECTED_PATH;

  if (getHrApplicationStatusPath(profile) !== expectedPath) {
    redirect("/dashboard");
  }

  return profile;
}
