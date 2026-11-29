export interface SupabaseConfig {
  url: string;
  publishableKey: string;
  isConfigured: boolean;
}

/**
 * Reads public Supabase configuration from environment variables.
 * Never accesses or exposes any service-role key.
 */
export function getSupabaseConfig(): SupabaseConfig {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
  const publishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ?? "";

  const isValidUrl =
    url.startsWith("https://") || url.startsWith("http://localhost");

  return {
    url,
    publishableKey,
    isConfigured: isValidUrl && publishableKey.length > 0,
  };
}
