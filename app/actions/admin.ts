"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAuthenticatedProfile } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { ActionState } from "@/app/actions/auth";
import { z } from "zod";

const userIdSchema = z.string().uuid("Invalid HR application.");

async function reviewHrApplication(
  formData: FormData,
  decision: "approved" | "rejected"
): Promise<ActionState> {
  const profile = await requireAuthenticatedProfile(["admin"]);
  if (profile.role !== "admin") {
    return { error: "Only administrators can review HR applications." };
  }

  const parsedUserId = userIdSchema.safeParse(formData.get("userId"));
  if (!parsedUserId.success) {
    return { error: parsedUserId.error.issues[0]?.message ?? "Invalid application." };
  }

  const supabase = await createSupabaseServerClient();
  const rpcName =
    decision === "approved" ? "approve_hr_account" : "reject_hr_account";
  const { error } = await supabase.rpc(rpcName, {
    target_user_id: parsedUserId.data,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard/admin");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/hr");
  redirect(`/dashboard/admin?hrApplication=${decision}`);
}

export async function approveHrAccountAction(
  _previousState: ActionState,
  formData: FormData
): Promise<ActionState> {
  return reviewHrApplication(formData, "approved");
}

export async function rejectHrAccountAction(
  _previousState: ActionState,
  formData: FormData
): Promise<ActionState> {
  return reviewHrApplication(formData, "rejected");
}
