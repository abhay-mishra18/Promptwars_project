"use server";

import { revalidatePath } from "next/cache";
import { canCandidateSubmitOffer, canHrReviewOffer } from "@/lib/auth/authorization";
import { requireAuthenticatedProfile } from "@/lib/auth/session";
import { generateUniqueOfferId } from "@/lib/offers/id";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Offer } from "@/lib/types/database";
import { offerCreateSchema, offerReviewSchema } from "@/lib/validation/schemas";
import type { ActionState } from "@/app/actions/auth";

export async function submitOfferAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const profile = await requireAuthenticatedProfile(["candidate"]);

  if (!canCandidateSubmitOffer(profile)) {
    return { error: "Only candidates can submit offers for verification." };
  }

  const parsed = offerCreateSchema.safeParse({
    companyName: formData.get("companyName"),
    hrEmail: formData.get("hrEmail") ?? undefined,
    roleTitle: formData.get("roleTitle"),
    location: formData.get("location"),
    ctcAnnual: formData.get("ctcAnnual"),
    joiningDate: formData.get("joiningDate"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid offer data." };
  }

  const uniqueOfferId = generateUniqueOfferId(parsed.data.companyName);
  const supabase = await createSupabaseServerClient();

  const { data: insertedOffer, error } = await supabase
    .from("offers")
    .insert({
      unique_offer_id: uniqueOfferId,
      candidate_id: profile.id,
      company_name: parsed.data.companyName,
      hr_email: parsed.data.hrEmail || null,
      role_title: parsed.data.roleTitle,
      location: parsed.data.location,
      ctc_annual: parsed.data.ctcAnnual,
      joining_date: parsed.data.joiningDate,
      status: "PENDING_VERIFICATION",
    })
    .select("id, unique_offer_id")
    .single<{ id: string; unique_offer_id: string }>();

  if (error || !insertedOffer) {
    return { error: error?.message ?? "Failed to submit offer." };
  }

  await supabase.from("audit_logs").insert({
    actor_id: profile.id,
    action: "OFFER_SUBMITTED",
    entity_type: "offer",
    entity_id: insertedOffer.id,
    payload: {
      unique_offer_id: insertedOffer.unique_offer_id,
      company_name: parsed.data.companyName,
    },
  });

  revalidatePath("/dashboard/candidate");
  return {
    success: `Offer submitted for verification (${insertedOffer.unique_offer_id}).`,
  };
}

export async function reviewOfferAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const profile = await requireAuthenticatedProfile(["hr", "admin"]);

  const parsed = offerReviewSchema.safeParse({
    offerId: formData.get("offerId"),
    status: formData.get("status"),
    verificationNotes: formData.get("verificationNotes") ?? undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid review input." };
  }

  const supabase = await createSupabaseServerClient();
  const { data: offer, error: fetchError } = await supabase
    .from("offers")
    .select("*")
    .eq("id", parsed.data.offerId)
    .single<Offer>();

  if (fetchError || !offer) {
    return { error: "Offer not found or you do not have permission to view it." };
  }

  if (!canHrReviewOffer(profile, offer)) {
    return {
      error:
        "Unauthorized: you can only review offers addressed to your company or HR email.",
    };
  }

  const { error: updateError } = await supabase
    .from("offers")
    .update({
      status: parsed.data.status,
      verification_notes: parsed.data.verificationNotes || null,
      reviewed_by: profile.id,
      reviewed_at: new Date().toISOString(),
    })
    .eq("id", offer.id);

  if (updateError) {
    return { error: updateError.message };
  }

  await supabase.from("audit_logs").insert({
    actor_id: profile.id,
    action: "OFFER_REVIEWED",
    entity_type: "offer",
    entity_id: offer.id,
    payload: {
      unique_offer_id: offer.unique_offer_id,
      old_status: offer.status,
      new_status: parsed.data.status,
    },
  });

  revalidatePath("/dashboard/hr");
  revalidatePath("/dashboard/candidate");
  revalidatePath("/dashboard/admin");
  return {
    success: `Offer ${offer.unique_offer_id} marked as ${parsed.data.status}.`,
  };
}
