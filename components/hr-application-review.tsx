"use client";

import { useActionState } from "react";
import {
  approveHrAccountAction,
  rejectHrAccountAction,
} from "@/app/actions/admin";
import type { ActionState } from "@/app/actions/auth";

const initialState: ActionState = {};

export function HrApplicationReview({ userId }: { userId: string }) {
  const [approveState, approveAction, isApproving] = useActionState(
    approveHrAccountAction,
    initialState
  );
  const [rejectState, rejectAction, isRejecting] = useActionState(
    rejectHrAccountAction,
    initialState
  );

  return (
    <div className="mt-4 border-t border-zinc-200 pt-4 dark:border-zinc-800">
      {approveState.error || rejectState.error ? (
        <p
          role="alert"
          className="mb-3 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200"
        >
          {approveState.error ?? rejectState.error}
        </p>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <form action={approveAction}>
          <input type="hidden" name="userId" value={userId} />
          <button
            type="submit"
            disabled={isApproving || isRejecting}
            className="rounded-md bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isApproving ? "Approving..." : "Approve HR"}
          </button>
        </form>
        <form action={rejectAction}>
          <input type="hidden" name="userId" value={userId} />
          <button
            type="submit"
            disabled={isApproving || isRejecting}
            className="rounded-md border border-rose-300 px-3 py-2 text-sm font-medium text-rose-700 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-rose-800 dark:text-rose-300 dark:hover:bg-rose-950/40"
          >
            {isRejecting ? "Rejecting..." : "Reject"}
          </button>
        </form>
      </div>
    </div>
  );
}
