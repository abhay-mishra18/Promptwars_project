"use client";

import { useActionState } from "react";
import { submitOfferAction } from "@/app/actions/offers";
import type { ActionState } from "@/app/actions/auth";

const initialState: ActionState = {};

export function SubmitOfferForm() {
  const [state, formAction, isPending] = useActionState(
    submitOfferAction,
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
            htmlFor="offer-company"
            className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            Company Name
          </label>
          <input
            id="offer-company"
            name="companyName"
            type="text"
            required
            minLength={2}
            placeholder="Acme Technologies Pvt Ltd"
            className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          />
        </div>

        <div>
          <label
            htmlFor="offer-hr-email"
            className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            Issuing HR Email (optional)
          </label>
          <input
            id="offer-hr-email"
            name="hrEmail"
            type="email"
            placeholder="hr@acme.com"
            className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="offer-role"
            className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            Role Title
          </label>
          <input
            id="offer-role"
            name="roleTitle"
            type="text"
            required
            minLength={2}
            placeholder="Software Engineer"
            className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          />
        </div>

        <div>
          <label
            htmlFor="offer-location"
            className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            Location
          </label>
          <input
            id="offer-location"
            name="location"
            type="text"
            required
            minLength={2}
            placeholder="Bengaluru"
            className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="offer-ctc"
            className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            Annual CTC (INR)
          </label>
          <input
            id="offer-ctc"
            name="ctcAnnual"
            type="number"
            required
            min={1}
            step="1"
            placeholder="1200000"
            className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          />
        </div>

        <div>
          <label
            htmlFor="offer-joining-date"
            className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            Joining Date
          </label>
          <input
            id="offer-joining-date"
            name="joiningDate"
            type="date"
            required
            className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
      >
        {isPending ? "Submitting..." : "Submit offer for verification"}
      </button>
    </form>
  );
}
