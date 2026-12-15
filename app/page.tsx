import Link from "next/link";
import { Code2, Plus } from "lucide-react";
import { Suspense } from "react";
import { createClient } from "../src/lib/supabase/server";
import { SnippetListSkeleton } from "../src/components/shell/skeletons";
import { SnippetList } from "../src/components/snippets/snippet-list";

export const instant = false;

async function PublicSnippetList() {
  const supabase = await createClient();
  const { data: snippets } = await supabase
    .from("snippets")
    .select("slug, title, description, updated_at")
    .eq("visibility", "public_link")
    .order("updated_at", { ascending: false });

  return <SnippetList snippets={snippets ?? []} />;
}

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold tracking-tight text-foreground"
          >
            <Code2 className="h-4 w-4 text-primary" aria-hidden="true" />
            <span>FakNoi</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/auth/sign-in"
              className="text-sm font-medium text-muted-foreground hover:text-foreground"
            >
              Sign in
            </Link>
            <Link
              href="/snippets/new"
              className="inline-flex h-8 items-center gap-1.5 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>New code</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Public code</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Browse active code shared with everyone.
          </p>
        </div>
        <Suspense fallback={<SnippetListSkeleton />}>
          <PublicSnippetList />
        </Suspense>
      </main>
    </div>
  );
}
