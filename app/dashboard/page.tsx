import { Suspense } from "react";
import { redirect } from "next/navigation";
import { requireAuthenticatedProfile } from "@/lib/auth/session";
import { getDashboardPath } from "@/lib/auth/routing";

async function DashboardRedirect(): Promise<React.ReactNode> {
  const profile = await requireAuthenticatedProfile();
  redirect(getDashboardPath(profile));
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-sm text-zinc-500">
          Loading dashboard...
        </div>
      }
    >
      <DashboardRedirect />
    </Suspense>
  );
}
