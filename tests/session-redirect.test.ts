import { describe, expect, it, vi, beforeEach } from "vitest";

const getUserMock = vi.fn();
const maybeSingleMock = vi.fn();

vi.mock("next/server", () => ({
  connection: vi.fn(async () => {}),
}));

vi.mock("next/navigation", () => ({
  redirect: vi.fn((url: string) => {
    throw new Error(`NEXT_REDIRECT:${url}`);
  }),
}));

vi.mock("@/lib/env", () => ({
  getSupabaseConfig: () => ({
    url: "https://example.supabase.co",
    publishableKey: "sb_publishable_test",
    isConfigured: true,
  }),
}));

vi.mock("@/lib/supabase/server", () => ({
  createSupabaseServerClient: async () => ({
    auth: {
      getUser: getUserMock,
    },
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: maybeSingleMock,
        }),
      }),
    }),
  }),
}));

import {
  requireAuthenticatedProfile,
  requireHrApplicantStatus,
} from "@/lib/auth/session";

function makeProfile(overrides: Record<string, unknown> = {}) {
  return {
    id: "user-123",
    email: "user@example.com",
    full_name: "OfferTrust User",
    role: "candidate",
    requested_role: "candidate",
    hr_approval_status: null,
    phone: null,
    headline: null,
    company_name: null,
    created_at: "2026-11-29T00:00:00Z",
    updated_at: "2026-11-29T00:00:00Z",
    ...overrides,
  };
}

describe("requireAuthenticatedProfile redirect boundaries", () => {
  beforeEach(() => {
    getUserMock.mockReset();
    maybeSingleMock.mockReset();
  });

  it("redirects unauthenticated users to /auth/login", async () => {
    getUserMock.mockResolvedValue({ data: { user: null }, error: null });

    await expect(requireAuthenticatedProfile()).rejects.toThrow(
      "NEXT_REDIRECT:/auth/login"
    );
  });

  it("does NOT redirect an authenticated user with missing profile back to /auth/login", async () => {
    getUserMock.mockResolvedValue({
      data: { user: { id: "user-123" } },
      error: null,
    });
    maybeSingleMock.mockResolvedValue({
      data: null,
      error: null,
    });

    await expect(requireAuthenticatedProfile()).rejects.toThrow(
      "NEXT_REDIRECT:/setup?reason=profile_missing"
    );
  });

  it("returns profile when user is authenticated and has matching role", async () => {
    const profile = makeProfile();

    getUserMock.mockResolvedValue({
      data: { user: { id: "user-123" } },
      error: null,
    });
    maybeSingleMock.mockResolvedValue({ data: profile, error: null });

    const result = await requireAuthenticatedProfile(["candidate"]);
    expect(result.id).toBe("user-123");
    expect(result.role).toBe("candidate");
  });

  it("routes pending HR applicants away from candidate offer routes", async () => {
    getUserMock.mockResolvedValue({
      data: { user: { id: "user-123" } },
      error: null,
    });
    maybeSingleMock.mockResolvedValue({
      data: makeProfile({
        requested_role: "hr",
        hr_approval_status: "PENDING",
        company_name: "Acme Technologies",
      }),
      error: null,
    });

    await expect(requireAuthenticatedProfile(["candidate"])).rejects.toThrow(
      "NEXT_REDIRECT:/hr/pending-approval"
    );
  });

  it("routes rejected HR applicants away from candidate offer routes", async () => {
    getUserMock.mockResolvedValue({
      data: { user: { id: "user-123" } },
      error: null,
    });
    maybeSingleMock.mockResolvedValue({
      data: makeProfile({
        requested_role: "hr",
        hr_approval_status: "REJECTED",
      }),
      error: null,
    });

    await expect(requireAuthenticatedProfile(["candidate"])).rejects.toThrow(
      "NEXT_REDIRECT:/hr/application-rejected"
    );
  });

  it("allows approved HR profiles through the HR role guard", async () => {
    const profile = makeProfile({
      role: "hr",
      requested_role: "hr",
      hr_approval_status: "APPROVED",
    });
    getUserMock.mockResolvedValue({
      data: { user: { id: "user-123" } },
      error: null,
    });
    maybeSingleMock.mockResolvedValue({ data: profile, error: null });

    const result = await requireAuthenticatedProfile(["hr"]);
    expect(result.role).toBe("hr");
    expect(result.hr_approval_status).toBe("APPROVED");
  });

  it("serves pending and rejected screens only to matching HR applicants", async () => {
    getUserMock.mockResolvedValue({
      data: { user: { id: "user-123" } },
      error: null,
    });
    maybeSingleMock.mockResolvedValue({
      data: makeProfile({
        requested_role: "hr",
        hr_approval_status: "PENDING",
      }),
      error: null,
    });

    await expect(requireHrApplicantStatus("PENDING")).resolves.toMatchObject({
      requested_role: "hr",
      hr_approval_status: "PENDING",
    });
    await expect(requireHrApplicantStatus("REJECTED")).rejects.toThrow(
      "NEXT_REDIRECT:/dashboard"
    );
  });

  it("does not let a candidate request the rejected-application screen", async () => {
    getUserMock.mockResolvedValue({
      data: { user: { id: "user-123" } },
      error: null,
    });
    maybeSingleMock.mockResolvedValue({ data: makeProfile(), error: null });

    await expect(requireHrApplicantStatus("REJECTED")).rejects.toThrow(
      "NEXT_REDIRECT:/dashboard"
    );
  });

  it("redirects non-admin profiles away from admin-only access", async () => {
    getUserMock.mockResolvedValue({
      data: { user: { id: "user-123" } },
      error: null,
    });
    maybeSingleMock.mockResolvedValue({ data: makeProfile(), error: null });

    await expect(requireAuthenticatedProfile(["admin"])).rejects.toThrow(
      "NEXT_REDIRECT:/dashboard"
    );
  });

  it("allows actual admin profiles through the admin role guard", async () => {
    getUserMock.mockResolvedValue({
      data: { user: { id: "user-123" } },
      error: null,
    });
    maybeSingleMock.mockResolvedValue({
      data: makeProfile({
        role: "admin",
        requested_role: null,
      }),
      error: null,
    });

    const result = await requireAuthenticatedProfile(["admin"]);
    expect(result.role).toBe("admin");
  });
});
