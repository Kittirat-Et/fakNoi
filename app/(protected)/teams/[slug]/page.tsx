import Link from "next/link";
import { createClient } from "../../../../src/lib/supabase/server";
import { SnippetList } from "../../../../src/components/snippets/snippet-list";
import { BackButton } from "../../../../src/components/shell/back-button";
import { NotFoundScreen } from "../../../../src/components/status/not-found-screen";
import { TeamManagement } from "../../../../src/components/teams/team-management";
import type { TeamRole } from "../../../../src/types/database";

export default async function TeamPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return null;

  const { data: team } = await supabase
    .from("teams")
    .select("id, name, slug, owner_id")
    .eq("slug", slug)
    .single();

  if (!team) {
    return <NotFoundScreen />;
  }

  const [{ data: snippets }, { data: members }] = await Promise.all([
    supabase
      .from("snippets")
      .select("slug, title, description, visibility, updated_at")
      .eq("team_id", team.id)
      .order("updated_at", { ascending: false }),
    supabase
      .from("team_members")
      .select("user_id, role")
      .eq("team_id", team.id)
      .order("created_at", { ascending: true }),
  ]);

  const normalizedMembers = (members ?? []).map((member) => ({
    userId: member.user_id,
    role: member.role as TeamRole,
  }));

  const currentMember = normalizedMembers.find((member) => member.userId === auth.user.id);
  const isOwner = team.owner_id === auth.user.id || currentMember?.role === "owner";
  const canCreateSnippet = isOwner || currentMember?.role === "editor";

  const { data: invitations } = isOwner
    ? await supabase
        .from("team_invitations")
        .select("id, email, role, expires_at")
        .eq("team_id", team.id)
        .is("accepted_at", null)
        .order("created_at", { ascending: false })
    : { data: [] };

  const normalizedInvitations = (invitations ?? []).map((inv) => ({
    id: inv.id,
    email: inv.email,
    role: inv.role as "editor" | "viewer",
    expiresAt: inv.expires_at,
  }));

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-4">
        <BackButton fallbackHref="/dashboard" />
      </div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              {team.name}
            </h1>
            {currentMember && (
              <span className="rounded-full border border-border bg-card px-2.5 py-0.5 text-xs capitalize text-muted-foreground">
                {currentMember.role}
              </span>
            )}
          </div>
          <p className="mt-1 font-mono text-xs text-muted-foreground">/{team.slug}</p>
        </div>
        {canCreateSnippet && (
          <Link
            href={`/snippets/new?team=${team.slug}`}
            className="inline-flex h-8 items-center rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            New team snippet
          </Link>
        )}
      </div>

      <SnippetList snippets={snippets ?? []} />

      <TeamManagement
        teamId={team.id}
        teamSlug={team.slug}
        currentUserId={auth.user.id}
        isOwner={isOwner}
        members={normalizedMembers}
        invitations={normalizedInvitations}
      />
    </main>
  );
}
