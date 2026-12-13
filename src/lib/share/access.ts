import type { Snippet } from "../../types/database";

export type ShareAccess = "public" | "password" | "expired" | "denied";

export function assertShareAccess(
  snippet: Pick<Snippet, "visibility" | "passwordHash" | "expiresAt">,
  now: Date,
): ShareAccess {
  if (snippet.visibility !== "public_link") return "denied";
  if (snippet.expiresAt && new Date(snippet.expiresAt).getTime() <= now.getTime()) {
    return "expired";
  }
  return snippet.passwordHash ? "password" : "public";
}
