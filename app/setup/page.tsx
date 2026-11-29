import Link from "next/link";
import { Suspense } from "react";
import { logoutAction } from "@/app/actions/auth";
import { Navbar } from "@/components/navbar";
import { getSessionContext } from "@/lib/auth/session";

async function SetupContent({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string }>;
}) {
  const [params, session] = await Promise.all([
    searchParams,
    getSessionContext(),
  ]);

  const isProfileMissing = params.reason === "profile_missing";

  return (
    <>
      <Navbar profile={session.profile} />
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-12 sm:px-6">
        {isProfileMissing ? (
          <div className="space-y-4 rounded-lg border border-amber-200 bg-amber-50 p-6 text-sm text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100">
            <h1 className="text-xl font-bold tracking-tight">
              Account Profile Not Found
            </h1>
            <p>
              You are signed in (user ID:{" "}
              <code className="font-mono text-xs">{session.userId}</code>), but
              your <code className="font-mono text-xs">public.profiles</code>{" "}
              record could not be loaded.
            </p>
            {session.profileError ? (
              <p className="rounded bg-white/70 p-2 font-mono text-xs text-rose-800 dark:bg-zinc-900 dark:text-rose-300">
                Database error: {session.profileError}
              </p>
            ) : null}
            <p>
              Make sure you have executed{" "}
              <code className="font-mono text-xs">
                supabase/migrations/0000_full_phase1_setup.sql
              </code>{" "}
              in the Supabase SQL Editor, then sign out and register a fresh
              account (or insert your row into{" "}
              <code className="font-mono text-xs">public.profiles</code>).
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="rounded-md bg-zinc-900 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900"
                >
                  Sign out
                </button>
              </form>
              <Link
                href="/dashboard"
                className="rounded-md border border-zinc-300 px-4 py-2 text-xs font-medium hover:bg-zinc-100 dark:border-zinc-700"
              >
                Retry Dashboard
              </Link>
            </div>
          </div>
        ) : (
          <>
            <h1 className="text-2xl font-bold tracking-tight">
              Supabase Configuration Required
            </h1>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              Complete these steps before signing in or submitting offers:
            </p>

            <ol className="mt-6 list-decimal space-y-4 pl-5 text-sm text-zinc-700 dark:text-zinc-300">
              <li>
                Open your Supabase Dashboard →{" "}
                <strong>Project Settings → API</strong> and copy your{" "}
                <strong>Project URL</strong> and{" "}
                <strong>Publishable (anon) Key</strong>.
              </li>
              <li>
                Open{" "}
                <code className="rounded bg-zinc-200 px-1.5 py-0.5 font-mono text-xs dark:bg-zinc-800">
                  .env.local
                </code>{" "}
                in the project root and paste those values into{" "}
                <code className="font-mono text-xs">
                  NEXT_PUBLIC_SUPABASE_URL
                </code>{" "}
                and{" "}
                <code className="font-mono text-xs">
                  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
                </code>
                . Never add a service-role key to client environment variables.
              </li>
              <li>
                Open the Supabase SQL Editor and run{" "}
                <code className="rounded bg-zinc-200 px-1.5 py-0.5 font-mono text-xs dark:bg-zinc-800">
                  supabase/migrations/0000_full_phase1_setup.sql
                </code>{" "}
                to create tables, triggers, indexes, and Row Level Security
                policies.
              </li>
              <li>Restart the Next.js dev server and return to the home page.</li>
            </ol>

            <div className="mt-8">
              <Link
                href="/"
                className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900"
              >
                Back to Home
              </Link>
            </div>
          </>
        )}
      </main>
    </>
  );
}

export default function SetupPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string }>;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <Suspense
        fallback={
          <div className="flex flex-1 items-center justify-center text-sm text-zinc-500">
            Loading...
          </div>
        }
      >
        <SetupContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
