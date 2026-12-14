import { SnippetListSkeleton } from "../../../src/components/shell/skeletons";

export default function DashboardLoading() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex items-center justify-between">
        <div className="h-7 w-28 rounded bg-muted motion-safe:animate-pulse" />
        <div className="h-8 w-24 rounded-md bg-muted motion-safe:animate-pulse" />
      </div>
      <SnippetListSkeleton />
    </main>
  );
}
