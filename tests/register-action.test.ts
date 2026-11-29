import { describe, expect, it, vi, beforeEach } from "vitest";

const signUpMock = vi.fn();
const signInWithPasswordMock = vi.fn();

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
      signUp: signUpMock,
      signInWithPassword: signInWithPasswordMock,
    },
  }),
}));

vi.mock("next/navigation", () => ({
  redirect: vi.fn((url: string) => {
    throw new Error(`NEXT_REDIRECT:${url}`);
  }),
}));

import { loginAction, registerAction } from "@/app/actions/auth";

describe("registerAction FormData flow", () => {
  beforeEach(() => {
    signUpMock.mockReset();
    signInWithPasswordMock.mockReset();
  });

  it("registers a Candidate when companyName is omitted from FormData (null)", async () => {
    signUpMock.mockResolvedValue({
      data: { session: null, user: { id: "user-1" } },
      error: null,
    });

    const formData = new FormData();
    formData.set("role", "candidate");
    formData.set("fullName", "Abhay Mishra");
    formData.set("email", "abhay@example.com");
    formData.set("password", "StrongPass123");

    const result = await registerAction({}, formData);

    expect(result.error).toBeUndefined();
    expect(result.success).toContain("Registration successful");
    expect(signUpMock).toHaveBeenCalledWith({
      email: "abhay@example.com",
      password: "StrongPass123",
      options: {
        data: {
          full_name: "Abhay Mishra",
          role: "candidate",
          requested_role: "candidate",
          company_name: null,
        },
      },
    });
  });

  it("registers an HR user when companyName is provided", async () => {
    signUpMock.mockResolvedValue({
      data: { session: null, user: { id: "user-2" } },
      error: null,
    });

    const formData = new FormData();
    formData.set("role", "hr");
    formData.set("fullName", "Priya Sharma");
    formData.set("companyName", "Acme Technologies");
    formData.set("email", "priya@acme.com");
    formData.set("password", "StrongPass123");

    const result = await registerAction({}, formData);

    expect(result.error).toBeUndefined();
    expect(result.success).toContain("Registration successful");
    expect(signUpMock).toHaveBeenCalledWith({
      email: "priya@acme.com",
      password: "StrongPass123",
      options: {
        data: {
          full_name: "Priya Sharma",
          role: "hr",
          requested_role: "hr",
          company_name: "Acme Technologies",
        },
      },
    });
  });

  it("rejects HR registration when companyName is missing", async () => {
    const formData = new FormData();
    formData.set("role", "hr");
    formData.set("fullName", "Priya Sharma");
    formData.set("email", "priya@acme.com");
    formData.set("password", "StrongPass123");

    const result = await registerAction({}, formData);

    expect(result.error).toBe(
      "HR accounts must specify a company name (at least 2 characters)."
    );
    expect(signUpMock).not.toHaveBeenCalled();
  });

  it("does not allow a client to register an admin account", async () => {
    const formData = new FormData();
    formData.set("role", "admin");
    formData.set("fullName", "Admin User");
    formData.set("email", "admin@example.com");
    formData.set("password", "StrongPass123");

    const result = await registerAction({}, formData);

    expect(result.error).toBeDefined();
    expect(signUpMock).not.toHaveBeenCalled();
  });

  it("logs in and redirects to the sanitized requested destination", async () => {
    signInWithPasswordMock.mockResolvedValue({ error: null });
    const formData = new FormData();
    formData.set("email", "candidate@example.com");
    formData.set("password", "StrongPass123");
    formData.set("next", "/dashboard/candidate?tab=offers");

    await expect(loginAction({}, formData)).rejects.toThrow(
      "NEXT_REDIRECT:/dashboard/candidate?tab=offers"
    );
    expect(signInWithPasswordMock).toHaveBeenCalledWith({
      email: "candidate@example.com",
      password: "StrongPass123",
    });
  });

  it("does not redirect to an external URL after login", async () => {
    signInWithPasswordMock.mockResolvedValue({ error: null });
    const formData = new FormData();
    formData.set("email", "candidate@example.com");
    formData.set("password", "StrongPass123");
    formData.set("next", "//example.com");

    await expect(loginAction({}, formData)).rejects.toThrow(
      "NEXT_REDIRECT:/dashboard"
    );
  });
});
