import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/auth-forms";
import { Navbar } from "@/components/navbar";
import { getSessionContext } from "@/lib/auth/session";

async function RegisterContent() {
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

  return (
    <div className="mx-auto w-full max-w-md rounded-lg border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <h1 className="text-xl font-bold tracking-tight">Create your account</h1>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        Register as a Candidate or HR Recruiter.
      </p>

      <div className="mt-6">
        <RegisterForm />
      </div>

      <p className="mt-4 text-center text-sm text-zinc-600 dark:text-zinc-400">
        Already have an account?{" "}
        <Link
          href="/auth/login"
          className="font-medium text-zinc-900 underline dark:text-zinc-100"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar profile={null} />
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <Suspense fallback={<div className="text-sm text-zinc-500">Loading...</div>}>
          <RegisterContent />
        </Suspense>
      </main>
    </div>
  );
}
