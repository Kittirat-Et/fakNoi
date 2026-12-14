"use server";

import { createHash, randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { createClient } from "../../lib/supabase/server";
import { teamInviteSchema } from "../../lib/validation/team";
import type { TeamInvitation } from "../../types/database";
import { consumeRateLimit } from "../../lib/security/rate-limit";

export type InvitationResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: { code: "UNAUTHENTICATED" | "FORBIDDEN" | "NOT_FOUND" | "VALIDATION_ERROR" | "DATABASE_ERROR"; message: string } };

export async function inviteTeamMember(
  input: unknown,
): Promise<InvitationResult<TeamInvitation & { inviteToken: string }>> {
  if (!consumeRateLimit("invite:team", 20, 60_000)) {
    return { ok: false, error: { code: "FORBIDDEN", message: "Too many invitations" } };
  }
  const parsed = teamInviteSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: { code: "VALIDATION_ERROR", message: "Invalid invitation" } };
  }

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) {
    return { ok: false, error: { code: "UNAUTHENTICATED", message: "Sign in required" } };
  }

  const token = randomUUID();
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const expiresAt = new Date(Date.now() + 7 * 86_400_000).toISOString();

  const { data, error } = await supabase
    .from("team_invitations")
    .insert({
      team_id: parsed.data.teamId,
      email: parsed.data.email,
      role: parsed.data.role,
      token_hash: tokenHash,
      invited_by: auth.user.id,
      expires_at: expiresAt,
    })
    .select("id, team_id, email, role, token_hash, invited_by, expires_at, accepted_at, created_at")
    .single();

  if (error || !data) {
    return { ok: false, error: { code: "FORBIDDEN", message: "Could not create invitation" } };
  }

  revalidatePath("/teams");

  return {
    ok: true,
    data: {
      id: data.id,
      teamId: data.team_id,
      email: data.email,
      role: data.role,
      tokenHash: data.token_hash,
      inviteToken: token,
      invitedBy: data.invited_by,
      expiresAt: data.expires_at,
      acceptedAt: data.accepted_at,
      createdAt: data.created_at,
    },
  };
}

export async function acceptTeamInvitation(token: string): Promise<InvitationResult<void>> {
  if (!token.trim()) {
    return { ok: false, error: { code: "VALIDATION_ERROR", message: "Invalid invitation" } };
  }

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) {
    return { ok: false, error: { code: "UNAUTHENTICATED", message: "Sign in required" } };
  }

  const tokenHash = createHash("sha256").update(token).digest("hex");
  const { data: invitation, error } = await supabase
    .from("team_invitations")
    .select("id, team_id, email, role, expires_at, accepted_at")
    .eq("token_hash", tokenHash)
    .gt("expires_at", new Date().toISOString())
    .is("accepted_at", null)
    .single();

  if (error || !invitation) {
    return { ok: false, error: { code: "NOT_FOUND", message: "Invitation is invalid or expired" } };
  }
  if (auth.user.email?.toLowerCase() !== invitation.email.toLowerCase()) {
    return { ok: false, error: { code: "FORBIDDEN", message: "Invitation belongs to another account" } };
  }

  const { error: memberError } = await supabase
    .from("team_members")
    .upsert({ team_id: invitation.team_id, user_id: auth.user.id, role: invitation.role }, { onConflict: "team_id,user_id" });
  if (memberError) {
    return { ok: false, error: { code: "DATABASE_ERROR", message: "Could not accept invitation" } };
  }

  await supabase
    .from("team_invitations")
    .update({ accepted_at: new Date().toISOString() })
    .eq("id", invitation.id);

  revalidatePath("/dashboard");
  revalidatePath("/teams");

  return { ok: true, data: undefined };
}

export async function acceptInvitationById(
  invitationId: string,
): Promise<InvitationResult<{ teamSlug: string | null }>> {
  if (!invitationId.trim()) {
    return { ok: false, error: { code: "VALIDATION_ERROR", message: "Invalid invitation" } };
  }

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) {
    return { ok: false, error: { code: "UNAUTHENTICATED", message: "Sign in required" } };
  }

  const { data: invitation, error } = await supabase
    .from("team_invitations")
    .select("id, team_id, email, role, expires_at, accepted_at")
    .eq("id", invitationId)
    .gt("expires_at", new Date().toISOString())
    .is("accepted_at", null)
    .single();

  if (error || !invitation) {
    return { ok: false, error: { code: "NOT_FOUND", message: "Invitation is invalid or expired" } };
  }
  if (auth.user.email?.toLowerCase() !== invitation.email.toLowerCase()) {
    return { ok: false, error: { code: "FORBIDDEN", message: "Invitation belongs to another account" } };
  }

  const { error: memberError } = await supabase
    .from("team_members")
    .upsert({ team_id: invitation.team_id, user_id: auth.user.id, role: invitation.role }, { onConflict: "team_id,user_id" });
  if (memberError) {
    return { ok: false, error: { code: "DATABASE_ERROR", message: "Could not accept invitation" } };
  }

  await supabase
    .from("team_invitations")
    .update({ accepted_at: new Date().toISOString() })
    .eq("id", invitation.id);

  const { data: team } = await supabase
    .from("teams")
    .select("slug")
    .eq("id", invitation.team_id)
    .single();

  revalidatePath("/dashboard");
  revalidatePath("/teams");

  return { ok: true, data: { teamSlug: team?.slug ?? null } };
}

export async function revokeTeamInvitation(invitationId: string): Promise<InvitationResult<void>> {
  if (!invitationId.trim()) {
    return { ok: false, error: { code: "VALIDATION_ERROR", message: "Invalid invitation" } };
  }

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) {
    return { ok: false, error: { code: "UNAUTHENTICATED", message: "Sign in required" } };
  }

  const { error } = await supabase
    .from("team_invitations")
    .delete()
    .eq("id", invitationId);

  if (error) {
    return { ok: false, error: { code: "FORBIDDEN", message: "Could not revoke invitation" } };
  }

  revalidatePath("/teams");
  return { ok: true, data: undefined };
}
