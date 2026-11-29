import { Suspense } from "react";
import { Navbar } from "@/components/navbar";
import { StatusBadge } from "@/components/status-badge";
import { SubmitOfferForm } from "@/components/submit-offer-form";
import { requireAuthenticatedProfile } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Offer } from "@/lib/types/database";

async function CandidateDashboardContent() {
  const profile = await requireAuthenticatedProfile(["candidate"]);
  const supabase = await createSupabaseServerClient();

  const { data: offers, error } = await supabase
    .from("offers")
    .select("*")
    .eq("candidate_id", profile.id)
    .order("created_at", { ascending: false })
    .limit(50)
    .returns<Offer[]>();

  return (
    <>
      <Navbar profile={profile} />
      <main className="mx-auto w-full max-w-5xl flex-1 space-y-8 px-4 py-10 sm:px-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Candidate Dashboard
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Welcome, {profile.full_name}. Submit an offer letter for HR
            verification and track its status.
          </p>
        </div>

        <section className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="text-lg font-semibold">Submit Offer for Verification</h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Your offer details remain private and are only visible to you, the
            designated company HR, and platform admins.
          </p>
          <div className="mt-5">
            <SubmitOfferForm />
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold">Your Submitted Offers</h2>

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
              You have not submitted any offers yet.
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
                      <h3 className="text-base font-semibold">
                        {offer.role_title} — {offer.company_name}
                      </h3>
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

                  {offer.verification_notes ? (
                    <div className="mt-4 rounded-md bg-zinc-50 p-3 text-xs text-zinc-700 dark:bg-zinc-800/60 dark:text-zinc-300">
                      <span className="font-medium">Reviewer notes: </span>
                      {offer.verification_notes}
                    </div>
                  ) : null}
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </>
  );
}

export default function CandidateDashboardPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Suspense
        fallback={
          <div className="flex flex-1 items-center justify-center text-sm text-zinc-500">
            Loading candidate dashboard...
          </div>
        }
      >
        <CandidateDashboardContent />
      </Suspense>
    </div>
  );
}
