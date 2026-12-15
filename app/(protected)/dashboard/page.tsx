import Link from "next/link";
import { Plus } from "lucide-react";
import { createClient } from "../../../src/lib/supabase/server";
import { SnippetList } from "../../../src/components/snippets/snippet-list";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();

  const [{ data: snippets }] = await Promise.all([
    supabase
      .from("snippets")
      .select("slug, title, description, visibility, updated_at")
      .eq("owner_id", auth.user?.id)
      .order("updated_at", { ascending: false }),
  ]);

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Code</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Code you own.
          </p>
        </div>
        <Link
          href="/snippets/new"
          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-card px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
        >
          <Plus className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
          <span>New code</span>
        </Link>
      </div>

      <SnippetList snippets={snippets ?? []} />
    </main>
  );
}
