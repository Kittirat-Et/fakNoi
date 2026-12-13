"use server";

import { createClient } from "@supabase/supabase-js";
import { passwordUnlockSchema } from "../../lib/validation/snippet";
import { assertShareAccess } from "../../lib/share/access";
import { verifyPassword } from "../../lib/share/password";
import { consumeRateLimit } from "../../lib/security/rate-limit";

export interface AuthorizedSnippetPayload {
  title: string;
  description: string | null;
  files: Array<{ filename: string; language: string; content: string }>;
}

export type ShareResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: { code: "NOT_FOUND" | "EXPIRED" | "INVALID_PASSWORD" | "VALIDATION_ERROR"; message: string } };

function serviceClient() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return null;
  }
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  );
}

export async function getPublicSnippetMetadata(slug: string): Promise<ShareResult<{
  title: string;
  description: string | null;
  protected: boolean;
  expired: boolean;
}>> {
  if (!slug.trim()) {
    return { ok: false, error: { code: "NOT_FOUND", message: "Snippet unavailable" } };
  }

  const supabase = serviceClient();
  if (!supabase) {
    return { ok: false, error: { code: "NOT_FOUND", message: "Snippet unavailable" } };
  }
  const { data: snippet } = await supabase
    .from("snippets")
    .select("slug, title, description, visibility, password_hash, expires_at")
    .eq("slug", slug)
    .single();

  if (!snippet) {
    return { ok: false, error: { code: "NOT_FOUND", message: "Snippet unavailable" } };
  }

  const access = assertShareAccess({
    visibility: snippet.visibility,
    passwordHash: snippet.password_hash,
    expiresAt: snippet.expires_at,
  }, new Date());

  if (access === "expired") {
    return { ok: false, error: { code: "EXPIRED", message: "Snippet unavailable" } };
  }
  if (access === "denied") {
    return { ok: false, error: { code: "NOT_FOUND", message: "Snippet unavailable" } };
  }

  return {
    ok: true,
    data: {
      title: snippet.title,
      description: snippet.description,
      protected: access === "password",
      expired: false,
    },
  };
}

export async function unlockPublicSnippet(input: unknown): Promise<ShareResult<AuthorizedSnippetPayload>> {
  if (!consumeRateLimit(`unlock:${input && typeof input === "object" && "slug" in input ? String(input.slug) : "unknown"}`, 10, 60_000)) {
    return { ok: false, error: { code: "INVALID_PASSWORD", message: "Too many attempts" } };
  }
  const parsed = passwordUnlockSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: { code: "VALIDATION_ERROR", message: "Invalid unlock request" } };
  }

  const supabase = serviceClient();
  if (!supabase) {
    return { ok: false, error: { code: "NOT_FOUND", message: "Snippet unavailable" } };
  }
  const { data: snippet } = await supabase
    .from("snippets")
    .select("id, title, description, visibility, password_hash, expires_at")
    .eq("slug", parsed.data.slug)
    .single();

  if (!snippet) {
    return { ok: false, error: { code: "NOT_FOUND", message: "Snippet unavailable" } };
  }

  const access = assertShareAccess({
    visibility: snippet.visibility,
    passwordHash: snippet.password_hash,
    expiresAt: snippet.expires_at,
  }, new Date());

  if (access === "expired") {
    return { ok: false, error: { code: "EXPIRED", message: "Snippet unavailable" } };
  }
  if (access === "denied") {
    return { ok: false, error: { code: "NOT_FOUND", message: "Snippet unavailable" } };
  }

  if (snippet.password_hash) {
    const valid = await verifyPassword(parsed.data.password, snippet.password_hash);
    if (!valid) {
      return { ok: false, error: { code: "INVALID_PASSWORD", message: "Invalid password" } };
    }
  }

  const { data: version } = await supabase
    .from("snippet_versions")
    .select("id")
    .eq("snippet_id", snippet.id)
    .order("version_number", { ascending: false })
    .limit(1)
    .single();

  const { data: files } = version
    ? await supabase
        .from("snippet_files")
        .select("filename, language, content")
        .eq("version_id", version.id)
    : { data: [] };

  return {
    ok: true,
    data: {
      title: snippet.title,
      description: snippet.description,
      files: files ?? [],
    },
  };
}
