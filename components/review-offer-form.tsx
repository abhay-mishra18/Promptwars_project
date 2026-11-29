"use client";

import { useActionState } from "react";
import { reviewOfferAction } from "@/app/actions/offers";
import type { ActionState } from "@/app/actions/auth";
import type { OfferStatus } from "@/lib/types/database";

const initialState: ActionState = {};

export function ReviewOfferForm({
  offerId,
  currentStatus,
  currentNotes,
}: {
  offerId: string;
  currentStatus: OfferStatus;
  currentNotes: string | null;
}) {
  const [state, formAction, isPending] = useActionState(
    reviewOfferAction,
    initialState
  );

  return (
    <form action={formAction} className="mt-4 space-y-3 border-t border-zinc-200 pt-3 dark:border-zinc-800">
      <input type="hidden" name="offerId" value={offerId} />

      {state.error ? (
        <div
          role="alert"
          className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200"
        >
          {state.error}
        </div>
      ) : null}

      {state.success ? (
        <div
          role="status"
          className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200"
        >
          {state.success}
        </div>
      ) : null}

      <div>
        <label
          htmlFor={`notes-${offerId}`}
          className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
        >
          Verification Notes (visible to candidate)
        </label>
        <input
          id={`notes-${offerId}`}
          name="verificationNotes"
          type="text"
          defaultValue={currentNotes ?? ""}
          placeholder="Confirmed against internal HR records"
          className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="submit"
          name="status"
          value="VERIFIED"
          disabled={isPending || currentStatus === "VERIFIED"}
          className="rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
        >
          Mark Verified
        </button>
        <button
          type="submit"
          name="status"
          value="REJECTED"
          disabled={isPending || currentStatus === "REJECTED"}
          className="rounded-md bg-rose-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-700 disabled:opacity-50"
        >
          Reject Offer
        </button>
      </div>
    </form>
  );
}
