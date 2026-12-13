import type { SupabaseClient } from "@supabase/supabase-js";

export type CleanupResult = { deleted: number };

export function ttlExpiration(
  presetOrCustom: "1h" | "24h" | "7d" | string,
  now: Date,
): Date | null {
  const durations: Record<"1h" | "24h" | "7d", number> = {
    "1h": 3_600_000,
    "24h": 86_400_000,
    "7d": 604_800_000,
  };

  if (presetOrCustom in durations) {
    return new Date(now.getTime() + durations[presetOrCustom as "1h" | "24h" | "7d"]);
  }

  const custom = new Date(presetOrCustom);
  if (Number.isNaN(custom.getTime()) || custom.getTime() <= now.getTime()) {
    return null;
  }
  return custom;
}

export function isExpired(expiresAt: string | null, now: Date): boolean {
  return Boolean(expiresAt && new Date(expiresAt).getTime() <= now.getTime());
}

export async function cleanupExpiredSnippets(
  supabase: SupabaseClient,
  now: Date,
): Promise<CleanupResult> {
  const { data, error } = await supabase
    .from("snippets")
    .delete()
    .lte("expires_at", now.toISOString())
    .select("id");

  if (error) throw error;
  return { deleted: data?.length ?? 0 };
}
