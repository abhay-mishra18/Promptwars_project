import { Suspense } from "react";
import { Navbar } from "@/components/navbar";
import { HrApplicationReview } from "@/components/hr-application-review";
import { ReviewOfferForm } from "@/components/review-offer-form";
import { StatusBadge } from "@/components/status-badge";
import { requireAuthenticatedProfile } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { OfferWithCandidate } from "@/lib/types/database";

interface HrApplication {
  id: string;
  full_name: string;
  email: string;
  company_name: string | null;
  created_at: string;
}

interface AuditRow {
  id: string;
  action: string;
  entity_type: string;
  entity_id: string;
  created_at: string;
}

async function AdminDashboardContent({
  searchParams,
}: {
  searchParams: Promise<{ hrApplication?: string }>;
}) {
  const profile = await requireAuthenticatedProfile(["admin"]);
  const supabase = await createSupabaseServerClient();

  const [
    { data: applications, error: applicationsError },
    { data: offers, error: offersError },
    { data: audits, error: auditsError },
    params,
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, full_name, email, company_name, created_at")
      .eq("requested_role", "hr")
      .eq("hr_approval_status", "PENDING")
      .order("created_at", { ascending: true })
      .returns<HrApplication[]>(),
    supabase
      .from("offers")
      .select(
        "*, candidate:profiles!offers_candidate_id_fkey(full_name, email, headline)"
      )
      .order("created_at", { ascending: false })
      .limit(50)
      .returns<OfferWithCandidate[]>(),
    supabase
      .from("audit_logs")
      .select("id, action, entity_type, entity_id, created_at")
      .order("created_at", { ascending: false })
      .limit(20)
      .returns<AuditRow[]>(),
    searchParams,
  ]);
  const approvalMessage =
    params?.hrApplication === "approved"
      ? "HR application approved."
      : params?.hrApplication === "rejected"
        ? "HR application rejected."
        : null;

  return (
    <>
      <Navbar profile={profile} />
      <main className="mx-auto w-full max-w-5xl flex-1 space-y-8 px-4 py-10 sm:px-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Admin Console</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Platform-wide offer review and audit logs.
          </p>
        </div>

        {approvalMessage ? (
          <p
            role="status"
            className="rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200"
          >
            {approvalMessage}
          </p>
        ) : null}

        <section className="space-y-4">
          <h2 className="text-lg font-semibold">Pending HR Applications</h2>
          {applicationsError ? (
            <div
              role="alert"
              className="rounded-md border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200"
            >
              Failed to load HR applications: {applicationsError.message}
            </div>
          ) : !applications || applications.length === 0 ? (
            <div className="rounded-lg border border-dashed border-zinc-300 bg-white p-8 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900">
              No HR applications are waiting for review.
            </div>
          ) : (
            <div className="grid gap-4">
              {applications.map((application) => (
                <article
                  key={application.id}
                  className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold">{application.full_name}</h3>
                      <p className="text-sm text-zinc-600 dark:text-zinc-400">
                        {application.email}
                      </p>
                      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                        Company: {application.company_name ?? "Not provided"}
                      </p>
                      <p className="mt-1 text-xs text-zinc-500">
                        Applied{" "}
                        {new Date(application.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
                      Pending
                    </span>
                  </div>
                  <HrApplicationReview userId={application.id} />
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold">All Offers</h2>
          {offersError ? (
            <div
              role="alert"
              className="rounded-md border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200"
            >
              Failed to load offers: {offersError.message}
            </div>
          ) : !offers || offers.length === 0 ? (
            <p className="text-sm text-zinc-500">No offers submitted yet.</p>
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
                      <p className="text-xs text-zinc-500">
                        Candidate:{" "}
                        {offer.candidate
                          ? `${offer.candidate.full_name} (${offer.candidate.email})`
                          : offer.candidate_id}
                      </p>
                    </div>
                    <StatusBadge status={offer.status} />
                  </div>

                  <ReviewOfferForm
                    offerId={offer.id}
                    currentStatus={offer.status}
                    currentNotes={offer.verification_notes}
                  />
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold">Recent Audit Events</h2>
          {auditsError ? (
            <div
              role="alert"
              className="rounded-md border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200"
            >
              Failed to load audit events: {auditsError.message}
            </div>
          ) : !audits || audits.length === 0 ? (
            <p className="text-sm text-zinc-500">No audit events recorded.</p>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950">
                  <tr>
                    <th className="px-3 py-2 font-medium">Action</th>
                    <th className="px-3 py-2 font-medium">Entity</th>
                    <th className="px-3 py-2 font-medium">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                  {audits.map((row) => (
                    <tr key={row.id}>
                      <td className="px-3 py-2 font-mono">{row.action}</td>
                      <td className="px-3 py-2 font-mono">
                        {row.entity_type}:{row.entity_id.slice(0, 8)}
                      </td>
                      <td className="px-3 py-2 text-zinc-500">
                        {row.created_at}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </>
  );
}

export default function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ hrApplication?: string }>;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <Suspense
        fallback={
          <div className="flex flex-1 items-center justify-center text-sm text-zinc-500">
            Loading admin console...
          </div>
        }
      >
        <AdminDashboardContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
