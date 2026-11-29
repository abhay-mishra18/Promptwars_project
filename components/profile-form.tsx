"use client";

import { useActionState } from "react";
import { updateProfileAction } from "@/app/actions/profile";
import type { ActionState } from "@/app/actions/auth";
import type { Profile } from "@/lib/types/database";

const initialState: ActionState = {};

export function ProfileForm({ profile }: { profile: Profile }) {
  const [state, formAction, isPending] = useActionState(
    updateProfileAction,
    initialState
  );

  return (
    <form action={formAction} className="space-y-4">
      {state.error ? (
        <div
          role="alert"
          className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200"
        >
          {state.error}
        </div>
      ) : null}

      {state.success ? (
        <div
          role="status"
          className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200"
        >
          {state.success}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="profile-email"
            className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            Email (read-only)
          </label>
          <input
            id="profile-email"
            type="email"
            value={profile.email}
            disabled
            className="mt-1 w-full rounded-md border border-zinc-200 bg-zinc-100 px-3 py-2 text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400"
          />
        </div>

        <div>
          <label
            htmlFor="profile-role"
            className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            Role (read-only)
          </label>
          <input
            id="profile-role"
            type="text"
            value={profile.role.toUpperCase()}
            disabled
            className="mt-1 w-full rounded-md border border-zinc-200 bg-zinc-100 px-3 py-2 text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="profile-full-name"
          className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          Full Name
        </label>
        <input
          id="profile-full-name"
          name="fullName"
          type="text"
          required
          minLength={2}
          defaultValue={profile.full_name}
          className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="profile-phone"
            className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            Phone
          </label>
          <input
            id="profile-phone"
            name="phone"
            type="tel"
            defaultValue={profile.phone ?? ""}
            placeholder="+91 98765 43210"
            className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          />
        </div>

        <div>
          <label
            htmlFor="profile-headline"
            className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            Headline
          </label>
          <input
            id="profile-headline"
            name="headline"
            type="text"
            defaultValue={profile.headline ?? ""}
            placeholder="Software Engineer / Technical Recruiter"
            className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          />
        </div>
      </div>

      {profile.role === "hr" ? (
        <div>
          <label
            htmlFor="profile-company"
            className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            Company Name
          </label>
          <input
            id="profile-company"
            name="companyName"
            type="text"
            required
            minLength={2}
            defaultValue={profile.company_name ?? ""}
            className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          />
        </div>
      ) : null}

      <button
        type="submit"
        disabled={isPending}
        className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
      >
        {isPending ? "Saving..." : "Save profile"}
      </button>
    </form>
  );
}
