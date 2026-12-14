import { CodeViewerSkeleton } from "../../../../src/components/shell/skeletons";

export default function SnippetLoading() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
      <CodeViewerSkeleton />
    </main>
  );
}
