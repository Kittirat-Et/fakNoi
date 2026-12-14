import Link from "next/link";
import { createClient } from "../../../../src/lib/supabase/server";
import { SnippetList } from "../../../../src/components/snippets/snippet-list";
import { BackButton } from "../../../../src/components/shell/back-button";
import { NotFoundScreen } from "../../../../src/components/status/not-found-screen";

export default async function TeamPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: team } = await supabase
    .from("teams")
    .select("id, name, slug")
    .eq("slug", slug)
    .single();

  if (!team) {
    return <NotFoundScreen />;
  }

  const { data: snippets } = await supabase
    .from("snippets")
    .select("slug, title, description, visibility, updated_at")
    .eq("team_id", team.id)
    .order("updated_at", { ascending: false });

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-4">
        <BackButton fallbackHref="/dashboard" />
      </div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            {team.name}
          </h1>
          <p className="mt-1 font-mono text-xs text-muted-foreground">/{team.slug}</p>
        </div>
        <Link
          href="/snippets/new"
          className="inline-flex h-8 items-center rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
        >
          New snippet
        </Link>
      </div>
      <SnippetList snippets={snippets ?? []} />
    </main>
  );
}
