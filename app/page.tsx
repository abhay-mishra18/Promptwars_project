import Link from "next/link";
import { Suspense } from "react";
import { ShieldCheck, FileCheck2, UserCheck } from "lucide-react";
import { Navbar } from "@/components/navbar";
import { getSessionContext } from "@/lib/auth/session";
import { getDashboardPath } from "@/lib/auth/routing";

async function HomeHeader() {
  const session = await getSessionContext();
  return <Navbar profile={session.profile} />;
}

async function HomeActions() {
  const session = await getSessionContext();

  if (!session.configured) {
    return (
      <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
        <p className="font-medium">Supabase configuration required</p>
        <p className="mt-1">
          Add <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
          <code className="font-mono">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> to{" "}
          <code className="font-mono">.env.local</code>, then run the SQL migration.
        </p>
        <Link
          href="/setup"
          className="mt-3 inline-block rounded-md bg-amber-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-amber-800 dark:bg-amber-200 dark:text-amber-950"
        >
          View setup instructions
        </Link>
      </div>
    );
  }

  if (session.profile) {
    const dashboardPath = getDashboardPath(session.profile);
    const dashboardLabel =
      dashboardPath === "/hr/pending-approval"
        ? "Check HR Application Status"
        : dashboardPath === "/hr/application-rejected"
          ? "View HR Application Decision"
          : `Go to ${session.profile.role.toUpperCase()} Dashboard`;

    return (
      <div className="flex flex-wrap gap-3">
        <Link
          href={dashboardPath}
          className="rounded-md bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          {dashboardLabel}
        </Link>
        <Link
          href="/dashboard/profile"
          className="rounded-md border border-zinc-300 px-5 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-900"
        >
          Manage Profile
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-3">
      <Link
        href="/auth/register"
        className="rounded-md bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
      >
        Create an Account
      </Link>
      <Link
        href="/auth/login"
        className="rounded-md border border-zinc-300 px-5 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-900"
      >
        Sign in
      </Link>
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Suspense fallback={<div className="h-14 border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950" />}>
        <HomeHeader />
      </Suspense>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-4 py-16 sm:px-6">
        <div className="max-w-2xl space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Phase 1 — Verified Offer Foundation</span>
          </div>

          <h1 className="text-4xl font-bold tracking-tight text-zinc-900 sm:text-5xl dark:text-zinc-50">
            Transparent and verified recruitment offers.
          </h1>

          <p className="text-lg text-zinc-600 dark:text-zinc-400">
            OfferTrust protects candidates from fraudulent offer letters and enables
            organizations to verify official offers with role-scoped access control
            and row-level security.
          </p>

          <Suspense fallback={<div className="h-11" />}>
            <HomeActions />
          </Suspense>
        </div>

        <div className="mt-16 grid gap-6 sm:grid-cols-3">
          <div className="rounded-lg border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <UserCheck className="h-5 w-5 text-emerald-600" aria-hidden="true" />
            <h2 className="mt-3 font-semibold">Role-Based Access</h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Separate portals and PostgreSQL RLS policies for candidates, HR
              recruiters, and platform admins.
            </p>
          </div>

          <div className="rounded-lg border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <FileCheck2 className="h-5 w-5 text-emerald-600" aria-hidden="true" />
            <h2 className="mt-3 font-semibold">Offer Verification</h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Candidates submit offers with unique IDs; company HR reviews and
              updates verification status in real time.
            </p>
          </div>

          <div className="rounded-lg border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <ShieldCheck className="h-5 w-5 text-emerald-600" aria-hidden="true" />
            <h2 className="mt-3 font-semibold">Private by Default</h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Candidate profiles and compensation details are never exposed
              publicly and are scoped strictly to authorized reviewers.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
