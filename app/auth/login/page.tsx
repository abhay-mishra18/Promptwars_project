import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth-forms";
import { Navbar } from "@/components/navbar";
import { getSessionContext } from "@/lib/auth/session";
import { getSafeRedirectPath } from "@/lib/auth/redirect";

async function LoginContent({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  const session = await getSessionContext();
  if (!session.configured) {
    redirect("/setup");
  }
  if (session.userId && session.profile) {
    redirect("/dashboard");
  }
  if (session.userId && !session.profile) {
    redirect("/setup?reason=profile_missing");
  }

  const params = await searchParams;
  const initialError =
    params.error === "auth_callback_failed"
      ? "Email confirmation link is invalid or expired. Please sign in or register again."
      : undefined;
  const nextPath = getSafeRedirectPath(params.next);

  return (
    <div className="mx-auto w-full max-w-md rounded-lg border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <h1 className="text-xl font-bold tracking-tight">Sign in to OfferTrust</h1>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        Access your candidate, HR, or admin portal.
      </p>

      <div className="mt-6">
        <LoginForm initialError={initialError} nextPath={nextPath} />
      </div>

      <p className="mt-4 text-center text-sm text-zinc-600 dark:text-zinc-400">
        New to OfferTrust?{" "}
        <Link
          href="/auth/register"
          className="font-medium text-zinc-900 underline dark:text-zinc-100"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar profile={null} />
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <Suspense fallback={<div className="text-sm text-zinc-500">Loading...</div>}>
          <LoginContent searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}
