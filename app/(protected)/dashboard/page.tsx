import Link from "next/link";
import { createClient } from "../../../src/lib/supabase/server";
import { SnippetList } from "../../../src/components/snippets/snippet-list";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: snippets } = await supabase
    .from("snippets")
    .select("slug, title, description, visibility, updated_at")
    .order("updated_at", { ascending: false });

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
          className="inline-flex h-8 items-center rounded-md border border-border bg-card px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
        >
          New team
        </Link>
      </div>
      <SnippetList snippets={snippets ?? []} />
    </main>
  );
}
