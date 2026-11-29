import { Suspense } from "react";
import { Navbar } from "@/components/navbar";
import { ReviewOfferForm } from "@/components/review-offer-form";
import { StatusBadge } from "@/components/status-badge";
import { requireAuthenticatedProfile } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { OfferWithCandidate } from "@/lib/types/database";

async function HrDashboardContent() {
  const profile = await requireAuthenticatedProfile(["hr", "admin"]);
  const supabase = await createSupabaseServerClient();

  const { data: offers, error } = await supabase
    .from("offers")
    .select(
      "*, candidate:profiles!offers_candidate_id_fkey(full_name, email, headline)"
    )
    .order("created_at", { ascending: false })
    .limit(50)
    .returns<OfferWithCandidate[]>();

  return (
    <>
      <Navbar profile={profile} />
      <main className="mx-auto w-full max-w-5xl flex-1 space-y-6 px-4 py-10 sm:px-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            HR Verification Portal
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Signed in as {profile.full_name}
            {profile.company_name ? ` (${profile.company_name})` : ""}. Review
            offers submitted for your organization.
          </p>
        </div>

        {error ? (
          <div
            role="alert"
            className="rounded-md border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200"
          >
            Failed to load offers: {error.message}
          </div>
        ) : null}

        {!offers || offers.length === 0 ? (
          <div className="rounded-lg border border-dashed border-zinc-300 bg-white p-8 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900">
            No offers currently match your company name or HR email.
          </div>
        ) : (
          <div className="grid gap-4">
            {offers.map((offer) => (
              <article
                key={offer.id}
                className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-xs text-zinc-500">
                      {offer.unique_offer_id}
                    </p>
                    <h2 className="text-base font-semibold">
                      {offer.role_title} — {offer.company_name}
                    </h2>
                    <p className="mt-0.5 text-xs text-zinc-600 dark:text-zinc-400">
                      Candidate:{" "}
                      {offer.candidate
                        ? `${offer.candidate.full_name} (${offer.candidate.email})`
                        : "Restricted"}
                    </p>
                  </div>
                  <StatusBadge status={offer.status} />
                </div>

                <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-3">
                  <div>
                    <dt className="text-xs text-zinc-500">Location</dt>
                    <dd>{offer.location}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-zinc-500">Annual CTC</dt>
                    <dd>
                      INR {Number(offer.ctc_annual).toLocaleString("en-IN")}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-zinc-500">Joining Date</dt>
                    <dd>{offer.joining_date}</dd>
                  </div>
                </dl>

                <ReviewOfferForm
                  offerId={offer.id}
                  currentStatus={offer.status}
                  currentNotes={offer.verification_notes}
                />
              </article>
            ))}
          </div>
        )}
      </main>
    </>
  );
}

export default function HrDashboardPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Suspense
        fallback={
          <div className="flex flex-1 items-center justify-center text-sm text-zinc-500">
            Loading HR dashboard...
          </div>
        }
      >
        <HrDashboardContent />
      </Suspense>
    </div>
  );
}
