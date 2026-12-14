import { SnippetListSkeleton } from "../../../../src/components/shell/skeletons";

export default function TeamLoading() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-6 h-7 w-40 rounded bg-muted motion-safe:animate-pulse" />
      <SnippetListSkeleton />
    </main>
  );
}
