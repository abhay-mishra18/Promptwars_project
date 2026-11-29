const DEFAULT_REDIRECT_PATH = "/dashboard";
const REDIRECT_BASE_URL = "https://offertrust.local";

export function getSafeRedirectPath(destination: string | null | undefined): string {
  if (
    !destination ||
    !destination.startsWith("/") ||
    destination.startsWith("//") ||
    destination.includes("\\")
  ) {
    return DEFAULT_REDIRECT_PATH;
  }

  try {
    const url = new URL(destination, REDIRECT_BASE_URL);
    if (
      url.origin !== REDIRECT_BASE_URL ||
      url.pathname === "/auth/login" ||
      url.pathname === "/auth/register" ||
      url.pathname === "/auth/callback"
    ) {
      return DEFAULT_REDIRECT_PATH;
    }

    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return DEFAULT_REDIRECT_PATH;
  }
}
