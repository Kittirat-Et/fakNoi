export function SnippetListSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading code list"
      className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card"
    >
      <span className="sr-only">Loading code list</span>
      {[0, 1, 2, 3].map((row) => (
        <div key={row} className="flex items-center justify-between gap-4 px-4 py-4">
          <div className="min-w-0 flex-1 space-y-2">
            <div className="h-4 w-44 rounded bg-muted motion-safe:animate-pulse" />
            <div className="h-3.5 w-72 max-w-full rounded bg-muted motion-safe:animate-pulse" />
          </div>
          <div className="h-5 w-16 rounded-full bg-muted motion-safe:animate-pulse" />
        </div>
      ))}
    </div>
  );
}

export function CodeViewerSkeleton() {
  return (
    <div role="status" aria-label="Loading code" className="space-y-5">
      <span className="sr-only">Loading code</span>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div className="space-y-2">
          <div className="h-7 w-56 rounded bg-muted motion-safe:animate-pulse" />
          <div className="flex gap-2">
            <div className="h-5 w-20 rounded-full bg-muted motion-safe:animate-pulse" />
            <div className="h-5 w-28 rounded bg-muted motion-safe:animate-pulse" />
          </div>
        </div>
        <div className="flex gap-2">
          <div className="h-8 w-44 rounded-md bg-muted motion-safe:animate-pulse" />
          <div className="h-8 w-32 rounded-md bg-muted motion-safe:animate-pulse" />
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-border bg-card">
        <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
          <div className="h-4 w-32 rounded bg-muted motion-safe:animate-pulse" />
          <div className="flex gap-2">
            <div className="h-7 w-16 rounded-md bg-muted motion-safe:animate-pulse" />
            <div className="h-7 w-20 rounded-md bg-muted motion-safe:animate-pulse" />
          </div>
        </div>
        <div className="space-y-2.5 p-4">
          <div className="h-3.5 w-3/4 rounded bg-muted motion-safe:animate-pulse" />
          <div className="h-3.5 w-1/2 rounded bg-muted motion-safe:animate-pulse" />
          <div className="h-3.5 w-5/6 rounded bg-muted motion-safe:animate-pulse" />
          <div className="h-3.5 w-2/3 rounded bg-muted motion-safe:animate-pulse" />
        </div>
      </div>
    </div>
  );
}
