"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "../../lib/supabase/server";
import {
  createSnippetSchema,
  createVersionSchema,
  deleteSnippetSchema,
} from "../../lib/validation/snippet";
import { detectLanguage } from "../../lib/snippets/language";
import { hashPassword } from "../../lib/share/password";
import type { Snippet, SnippetVersion } from "../../types/database";

export type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: { code: "UNAUTHENTICATED" | "FORBIDDEN" | "VALIDATION_ERROR" | "DATABASE_ERROR"; message: string } };

export async function createSnippet(input: unknown): Promise<ActionResult<Snippet>> {
  const parsed = createSnippetSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: { code: "VALIDATION_ERROR", message: "Invalid snippet input" } };
  }

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) {
    return { ok: false, error: { code: "UNAUTHENTICATED", message: "Sign in required" } };
  }

  const passwordHash = parsed.data.password
    ? await hashPassword(parsed.data.password)
    : null;

  const { data, error } = await supabase.rpc("create_snippet", {
    p_title: parsed.data.title,
    p_description: parsed.data.description ?? null,
    p_team_id: parsed.data.teamId,
    p_visibility: parsed.data.visibility,
    p_password_hash: passwordHash,
    p_expires_at: parsed.data.expiresAt ?? null,
    p_commit_message: parsed.data.commitMessage ?? null,
    p_files: parsed.data.files.map((file) => ({
      filename: file.filename,
      language: detectLanguage(file.filename),
      content: file.content,
    })),
  });

  if (error || !data) {
    return { ok: false, error: { code: "DATABASE_ERROR", message: "Could not create snippet" } };
  }

  const { data: snippet } = await supabase
    .from("snippets")
    .select("id, slug, owner_id, team_id, title, description, visibility, expires_at, created_at, updated_at")
    .eq("id", data)
    .single();

  revalidatePath("/");
  if (!snippet) {
    return { ok: false, error: { code: "DATABASE_ERROR", message: "Could not load created snippet" } };
  }

  return {
    ok: true,
    data: {
      id: snippet.id,
      slug: snippet.slug,
      ownerId: snippet.owner_id,
      teamId: snippet.team_id,
      title: snippet.title,
      description: snippet.description,
      visibility: snippet.visibility as Snippet["visibility"],
      passwordHash: null,
      expiresAt: snippet.expires_at,
      createdAt: snippet.created_at,
      updatedAt: snippet.updated_at,
    },
  };
}

export async function createSnippetVersion(input: unknown): Promise<ActionResult<SnippetVersion>> {
  const parsed = createVersionSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: { code: "VALIDATION_ERROR", message: "Invalid version input" } };
  }

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) {
    return { ok: false, error: { code: "UNAUTHENTICATED", message: "Sign in required" } };
  }

  const { data, error } = await supabase.rpc("create_snippet_version", {
    p_snippet_id: parsed.data.snippetId,
    p_commit_message: parsed.data.commitMessage ?? null,
    p_files: parsed.data.files.map((file) => ({
      filename: file.filename,
      language: detectLanguage(file.filename),
      content: file.content,
    })),
  });

  if (error || !data) {
    return { ok: false, error: { code: "DATABASE_ERROR", message: "Could not create version" } };
  }

  const { data: version } = await supabase
    .from("snippet_versions")
    .select("id, snippet_id, version_number, commit_message, created_by, created_at")
    .eq("id", data)
    .single();

  if (!version) {
    return { ok: false, error: { code: "DATABASE_ERROR", message: "Could not load created version" } };
  }

  return {
    ok: true,
    data: {
      id: version.id,
      snippetId: version.snippet_id,
      versionNumber: version.version_number,
      commitMessage: version.commit_message,
      createdBy: version.created_by,
      createdAt: version.created_at,
    },
  };
}

export async function deleteSnippet(
  input: unknown,
): Promise<ActionResult<{ id: string; slug: string }>> {
  const parsed = deleteSnippetSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: { code: "VALIDATION_ERROR", message: "Invalid snippet ID" } };
  }

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) {
    return { ok: false, error: { code: "UNAUTHENTICATED", message: "Sign in required" } };
  }

  const { data: snippet } = await supabase
    .from("snippets")
    .select("id, slug, owner_id, team_id, visibility")
    .eq("id", parsed.data.snippetId)
    .single();

  if (!snippet) {
    return {
      ok: false,
      error: { code: "FORBIDDEN", message: "Snippet not found or permission denied" },
    };
  }

  let canDelete = snippet.owner_id === auth.user.id;
  if (!canDelete && snippet.visibility === "team" && snippet.team_id) {
    const { data: membership } = await supabase
      .from("team_members")
      .select("role")
      .eq("team_id", snippet.team_id)
      .eq("user_id", auth.user.id)
      .single();
    canDelete = membership?.role === "owner";
  }

  if (!canDelete) {
    return {
      ok: false,
      error: {
        code: "FORBIDDEN",
        message: "Only the snippet owner or team owner can delete this snippet",
      },
    };
  }

  const { data: deleted, error } = await supabase
    .from("snippets")
    .delete()
    .eq("id", snippet.id)
    .select("id")
    .single();

  if (error || !deleted) {
    return { ok: false, error: { code: "DATABASE_ERROR", message: "Could not delete snippet" } };
  }

  revalidatePath("/");
  revalidatePath("/dashboard");
  revalidatePath("/teams");

  return { ok: true, data: { id: snippet.id, slug: snippet.slug } };
}
