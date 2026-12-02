import { createClient, SupabaseClient } from "@supabase/supabase-js";

export const DEFAULT_SUPABASE_URL = "https://dvitjuvtuwstxuumqksp.supabase.co";

export interface SupabaseConnectionConfig {
  url?: string;
  anonKey?: string;
}

export function resolveSupabaseCredentials(override?: SupabaseConnectionConfig): {
  url: string | null;
  key: string | null;
  source: "env" | "override" | "none";
} {
  const overrideUrl = override?.url?.trim();
  const overrideKey = override?.anonKey?.trim();

  if (overrideUrl && overrideKey) {
    return { url: overrideUrl, key: overrideKey, source: "override" };
  }

  const envUrl =
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    process.env.SUPABASE_URL ||
    DEFAULT_SUPABASE_URL;
  const envKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.SUPABASE_ANON_KEY;

  if (overrideKey) {
    return { url: envUrl, key: overrideKey, source: "override" };
  }

  if (envUrl && envKey) {
    return { url: envUrl, key: envKey, source: "env" };
  }

  return { url: envUrl, key: null, source: "none" };
}

export function getSupabaseClient(override?: SupabaseConnectionConfig): SupabaseClient | null {
  const { url, key } = resolveSupabaseCredentials(override);
  if (!url || !key) return null;

  try {
    return createClient(url, key, {
      auth: { persistSession: false },
    });
  } catch (err) {
    console.warn("Failed to create Supabase client:", err);
    return null;
  }
}
