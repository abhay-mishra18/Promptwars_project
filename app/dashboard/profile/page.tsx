import { Suspense } from "react";
import { Navbar } from "@/components/navbar";
import { ProfileForm } from "@/components/profile-form";
import { requireAuthenticatedProfile } from "@/lib/auth/session";

async function ProfileContent() {
  const profile = await requireAuthenticatedProfile();

  return (
    <>
      <Navbar profile={profile} />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6">
        <div className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <h1 className="text-xl font-bold tracking-tight">Your Profile</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Update your contact details and headline.
          </p>
          <div className="mt-6">
            <ProfileForm profile={profile} />
          </div>
        </div>
      </main>
    </>
  );
}

export default function ProfilePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Suspense
        fallback={
          <div className="flex flex-1 items-center justify-center text-sm text-zinc-500">
            Loading profile...
          </div>
        }
      >
        <ProfileContent />
      </Suspense>
    </div>
  );
}
