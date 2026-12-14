import Link from "next/link";
import { Plus, Users } from "lucide-react";
import { createClient } from "../../../src/lib/supabase/server";
import { SnippetList } from "../../../src/components/snippets/snippet-list";
import { PendingInvitations } from "../../../src/components/teams/pending-invitations";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();

  const [{ data: snippets }, { data: teams }, { data: invitations }] = await Promise.all([
    supabase
      .from("snippets")
      .select("slug, title, description, visibility, updated_at")
      .order("updated_at", { ascending: false }),
    supabase
      .from("teams")
      .select("name, slug")
      .order("name", { ascending: true }),
    auth.user?.email
      ? supabase
          .from("team_invitations")
          .select("id, role, expires_at")
          .ilike("email", auth.user.email)
          .is("accepted_at", null)
          .gt("expires_at", new Date().toISOString())
      : Promise.resolve({ data: [] }),
  ]);

  const pendingInvitations = (invitations ?? []).map((inv) => ({
    id: inv.id,
    role: inv.role as "editor" | "viewer",
    expiresAt: inv.expires_at,
  }));

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Snippets</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Your personal and shared team code drawers.
          </p>
        </div>
        <Link
          href="/teams/new"
          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-card px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
        >
          <Plus className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
          <span>New team</span>
        </Link>
      </div>

      <PendingInvitations invitations={pendingInvitations} />

      {teams && teams.length > 0 && (
        <section aria-label="Your teams" className="mb-6 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Teams:</span>
          </span>
          {teams.map((team) => (
            <Link
              key={team.slug}
              href={`/teams/${team.slug}`}
              className="inline-flex h-7 items-center rounded-md border border-border bg-card px-2.5 text-xs font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
            >
              {team.name}
            </Link>
          ))}
        </section>
      )}

      <SnippetList snippets={snippets ?? []} />
    </main>
  );
}
