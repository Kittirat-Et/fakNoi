import { createClient } from "../../../../src/lib/supabase/server";
import { SnippetEditor } from "../../../../src/components/snippets/snippet-editor";
import { BackButton } from "../../../../src/components/shell/back-button";

export default async function NewSnippetPage({
  searchParams,
}: {
  searchParams: Promise<{ team?: string }>;
}) {
  const { team } = await searchParams;
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();

  let editableTeams: Array<{ id: string; name: string; slug: string }> = [];
  if (auth.user) {
    const { data: memberships } = await supabase
      .from("team_members")
      .select("team_id, role")
      .eq("user_id", auth.user.id)
      .in("role", ["owner", "editor"]);

    const teamIds = (memberships ?? []).map((item) => item.team_id);
    if (teamIds.length > 0) {
      const { data: teams } = await supabase
        .from("teams")
        .select("id, name, slug")
        .in("id", teamIds)
        .order("name", { ascending: true });
      editableTeams = teams ?? [];
    }
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-4">
        <BackButton fallbackHref={team ? `/teams/${team}` : "/dashboard"} />
      </div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Create snippet</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Bundle one or more files with optional expiration and visibility controls.
        </p>
      </div>
      <SnippetEditor teams={editableTeams} initialTeamSlug={team} />
    </main>
  );
}
