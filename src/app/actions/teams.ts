"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "../../lib/supabase/server";
import type { Team, TeamRole } from "../../types/database";

export type TeamActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: { code: "UNAUTHENTICATED" | "FORBIDDEN" | "VALIDATION_ERROR" | "DATABASE_ERROR"; message: string } };

export async function createTeam(input: { name: string }): Promise<TeamActionResult<Team>> {
  const name = input.name.trim();
  if (name.length < 1 || name.length > 120) {
    return { ok: false, error: { code: "VALIDATION_ERROR", message: "Invalid team name" } };
  }

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) {
    return { ok: false, error: { code: "UNAUTHENTICATED", message: "Sign in required" } };
  }

  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || `team-${crypto.randomUUID().slice(0, 8)}`;
  const { data, error } = await supabase.rpc("create_team", { p_name: name, p_slug: slug });
  if (error || !data) {
    return { ok: false, error: { code: "DATABASE_ERROR", message: "Could not create team" } };
  }

  revalidatePath("/dashboard");
  revalidatePath("/teams");
  return {
    ok: true,
    data: {
      id: data,
      name,
      slug,
      ownerId: auth.user.id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  };
}

export async function updateTeamMemberRole(
  teamId: string,
  userId: string,
  role: TeamRole,
): Promise<TeamActionResult<void>> {
  if (role === "owner") {
    return { ok: false, error: { code: "FORBIDDEN", message: "Cannot grant owner through this action" } };
  }

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) {
    return { ok: false, error: { code: "UNAUTHENTICATED", message: "Sign in required" } };
  }

  const { error } = await supabase
    .from("team_members")
    .update({ role, updated_at: new Date().toISOString() })
    .eq("team_id", teamId)
    .eq("user_id", userId);

  if (error) {
    return { ok: false, error: { code: "FORBIDDEN", message: "Could not update team member" } };
  }
  revalidatePath(`/teams/${teamId}`);
  revalidatePath("/teams");
  return { ok: true, data: undefined };
}

export async function removeTeamMember(
  teamId: string,
  userId: string,
): Promise<TeamActionResult<void>> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) {
    return { ok: false, error: { code: "UNAUTHENTICATED", message: "Sign in required" } };
  }
  if (userId === auth.user.id) {
    return { ok: false, error: { code: "FORBIDDEN", message: "Team owner cannot remove themselves" } };
  }

  const { error } = await supabase
    .from("team_members")
    .delete()
    .eq("team_id", teamId)
    .eq("user_id", userId);

  if (error) {
    return { ok: false, error: { code: "FORBIDDEN", message: "Could not remove team member" } };
  }
  revalidatePath("/teams");
  return { ok: true, data: undefined };
}
