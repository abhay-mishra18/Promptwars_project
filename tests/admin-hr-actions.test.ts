import { beforeEach, describe, expect, it, vi } from "vitest";

const { requireProfileMock, rpcMock, redirectMock, revalidatePathMock } =
  vi.hoisted(() => ({
    requireProfileMock: vi.fn(),
    rpcMock: vi.fn(),
    redirectMock: vi.fn((path: string) => {
      throw new Error(`NEXT_REDIRECT:${path}`);
    }),
    revalidatePathMock: vi.fn(),
  }));

vi.mock("@/lib/auth/session", () => ({
  requireAuthenticatedProfile: requireProfileMock,
}));

vi.mock("@/lib/supabase/server", () => ({
  createSupabaseServerClient: async () => ({
    rpc: rpcMock,
  }),
}));

vi.mock("next/navigation", () => ({
  redirect: redirectMock,
}));

vi.mock("next/cache", () => ({
  revalidatePath: revalidatePathMock,
}));

import {
  approveHrAccountAction,
  rejectHrAccountAction,
} from "@/app/actions/admin";

const applicationId = "550e8400-e29b-41d4-a716-446655440000";

describe("admin HR application actions", () => {
  beforeEach(() => {
    requireProfileMock.mockReset();
    rpcMock.mockReset();
    redirectMock.mockClear();
    revalidatePathMock.mockClear();
    requireProfileMock.mockResolvedValue({ role: "admin" });
    rpcMock.mockResolvedValue({ error: null });
  });

  it("approves through the authenticated admin RPC and reports success", async () => {
    const formData = new FormData();
    formData.set("userId", applicationId);

    await expect(approveHrAccountAction({}, formData)).rejects.toThrow(
      "NEXT_REDIRECT:/dashboard/admin?hrApplication=approved"
    );

    expect(requireProfileMock).toHaveBeenCalledWith(["admin"]);
    expect(rpcMock).toHaveBeenCalledWith("approve_hr_account", {
      target_user_id: applicationId,
    });
  });

  it("rejects through the authenticated admin RPC and reports success", async () => {
    const formData = new FormData();
    formData.set("userId", applicationId);

    await expect(rejectHrAccountAction({}, formData)).rejects.toThrow(
      "NEXT_REDIRECT:/dashboard/admin?hrApplication=rejected"
    );

    expect(requireProfileMock).toHaveBeenCalledWith(["admin"]);
    expect(rpcMock).toHaveBeenCalledWith("reject_hr_account", {
      target_user_id: applicationId,
    });
  });

  it("does not call an RPC when the authenticated profile is not an admin", async () => {
    requireProfileMock.mockResolvedValue({ role: "candidate" });
    const formData = new FormData();
    formData.set("userId", applicationId);

    await expect(approveHrAccountAction({}, formData)).resolves.toEqual({
      error: "Only administrators can review HR applications.",
    });
    expect(rpcMock).not.toHaveBeenCalled();
  });

  it("returns RPC failures without reporting success", async () => {
    rpcMock.mockResolvedValue({
      error: { message: "Approval denied by database." },
    });
    const formData = new FormData();
    formData.set("userId", applicationId);

    await expect(approveHrAccountAction({}, formData)).resolves.toEqual({
      error: "Approval denied by database.",
    });
  });
});
