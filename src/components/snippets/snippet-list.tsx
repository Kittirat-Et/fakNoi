import Link from "next/link";
import { ChevronRight, Code2, Plus } from "lucide-react";
export interface SnippetListItem {
  slug: string;
  title: string;
  description?: string | null;
  updated_at?: string;
}

export function SnippetList({ snippets }: { snippets: SnippetListItem[] }) {
  if (snippets.length === 0) {
    return (
      <section className="rounded-lg border border-border bg-card px-6 py-12 text-center">
        <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-md border border-border bg-background text-muted-foreground">
          <Code2 className="h-5 w-5" aria-hidden="true" />
        </div>
        <h2 className="text-lg font-semibold text-foreground">No code yet</h2>
        <p className="mx-auto mt-1.5 max-w-sm text-sm text-muted-foreground">
          Create code to store and version files publicly.
        </p>
        <Link
          href="/snippets/new"
          className="mt-5 inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>New code</span>
        </Link>
      </section>
    );
  }

  return (
    <div className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
      {snippets.map((snippet) => (
          <Link
            key={snippet.slug}
            href={`/snippets/${snippet.slug}`}
            className="group flex items-center justify-between gap-4 px-4 py-3.5 transition-colors hover:bg-muted/50 focus-visible:outline-2 focus-visible:outline-ring"
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h2 className="truncate text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                  {snippet.title}
                </h2>
                <span className="hidden font-mono text-xs text-muted-foreground sm:inline">
                  /{snippet.slug}
                </span>
              </div>
              {snippet.description && (
                <p className="mt-0.5 truncate text-sm text-muted-foreground">
                  {snippet.description}
                </p>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-3">
              <ChevronRight
                className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </div>
          </Link>
        ))}
    </div>
  );
}
