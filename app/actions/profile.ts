"use server";

import { revalidatePath } from "next/cache";
import { requireAuthenticatedProfile } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { profileUpdateSchema } from "@/lib/validation/schemas";
import type { ActionState } from "@/app/actions/auth";

export async function updateProfileAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const profile = await requireAuthenticatedProfile();

  const parsed = profileUpdateSchema.safeParse({
    fullName: formData.get("fullName"),
    phone: formData.get("phone") ?? undefined,
    headline: formData.get("headline") ?? undefined,
    companyName: formData.get("companyName") ?? undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid profile data." };
  }

  if (
    profile.role === "hr" &&
    (!parsed.data.companyName || parsed.data.companyName.trim().length < 2)
  ) {
    return {
      error: "HR accounts must keep a valid company name (at least 2 characters).",
    };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: parsed.data.fullName,
      phone: parsed.data.phone || null,
      headline: parsed.data.headline || null,
      company_name:
        profile.role === "hr" ? parsed.data.companyName || null : profile.company_name,
    })
    .eq("id", profile.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard/profile");
  revalidatePath("/dashboard");
  return { success: "Profile updated." };
}
