"use server";

import { createClient } from "../../lib/supabase/server";
import { assertShareAccess } from "../../lib/share/access";

export interface AuthorizedSnippetPayload {
  title: string;
  description: string | null;
  files: Array<{ filename: string; language: string; content: string }>;
}

export type ShareResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: { code: "NOT_FOUND" | "EXPIRED"; message: string } };

export async function getPublicSnippetMetadata(slug: string): Promise<ShareResult<AuthorizedSnippetPayload>> {
  if (!slug.trim()) {
    return { ok: false, error: { code: "NOT_FOUND", message: "Code unavailable" } };
  }

  const supabase = await createClient();
  const { data: snippet } = await supabase
    .from("snippets")
    .select("id, title, description, visibility, expires_at")
    .eq("slug", slug)
    .single();

  if (!snippet) {
    return { ok: false, error: { code: "NOT_FOUND", message: "Code unavailable" } };
  }

  const access = assertShareAccess({
    visibility: snippet.visibility,
    passwordHash: null,
    expiresAt: snippet.expires_at,
  }, new Date());

  if (access === "expired") {
    return { ok: false, error: { code: "EXPIRED", message: "Code unavailable" } };
  }
  if (access === "denied") {
    return { ok: false, error: { code: "NOT_FOUND", message: "Code unavailable" } };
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
