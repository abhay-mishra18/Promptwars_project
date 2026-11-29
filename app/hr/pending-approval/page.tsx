import { Suspense } from "react";
import { Navbar } from "@/components/navbar";
import { requireHrApplicantStatus } from "@/lib/auth/session";

async function HrPendingApprovalContent() {
  const profile = await requireHrApplicantStatus("PENDING");

  return (
    <>
      <Navbar profile={profile} />
      <main className="mx-auto flex w-full max-w-2xl flex-1 items-center px-4 py-12 sm:px-6">
        <section
          role="status"
          className="w-full rounded-xl border border-amber-200 bg-white p-8 shadow-sm dark:border-amber-900 dark:bg-zinc-900"
        >
          <p className="text-sm font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-300">
            HR application pending
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight">
            Your application is awaiting approval
          </h1>
          <p className="mt-3 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
            An OfferTrust administrator is reviewing your request to join as an
            HR representative for {profile.company_name ?? "your company"}.
            HR tools and offer access will become available after approval.
          </p>
          <p className="mt-5 text-sm text-zinc-600 dark:text-zinc-400">
            You can return here later to check for an update. Your candidate
            account remains unchanged while this request is pending.
          </p>
        </section>
      </main>
    </>
  );
}

export default function HrPendingApprovalPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Suspense
        fallback={
          <div className="flex flex-1 items-center justify-center text-sm text-zinc-500">
            Loading application status...
          </div>
        }
      >
        <HrPendingApprovalContent />
      </Suspense>
    </div>
  );
}
