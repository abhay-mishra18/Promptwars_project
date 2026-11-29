import { Suspense } from "react";
import { Navbar } from "@/components/navbar";
import { requireHrApplicantStatus } from "@/lib/auth/session";

async function HrApplicationRejectedContent() {
  const profile = await requireHrApplicantStatus("REJECTED");

  return (
    <>
      <Navbar profile={profile} />
      <main className="mx-auto flex w-full max-w-2xl flex-1 items-center px-4 py-12 sm:px-6">
        <section
          role="alert"
          className="w-full rounded-xl border border-rose-200 bg-white p-8 shadow-sm dark:border-rose-900 dark:bg-zinc-900"
        >
          <p className="text-sm font-semibold uppercase tracking-wide text-rose-700 dark:text-rose-300">
            HR application not approved
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight">
            Your HR application was rejected
          </h1>
          <p className="mt-3 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
            Your request to join OfferTrust as an HR representative was not
            approved. Your account has not been granted HR access. Contact
            OfferTrust support if you believe this decision needs review.
          </p>
        </section>
      </main>
    </>
  );
}

export default function HrApplicationRejectedPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Suspense
        fallback={
          <div className="flex flex-1 items-center justify-center text-sm text-zinc-500">
            Loading application status...
          </div>
        }
      >
        <HrApplicationRejectedContent />
      </Suspense>
    </div>
  );
}
