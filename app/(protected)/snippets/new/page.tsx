import { SnippetEditor } from "../../../../src/components/snippets/snippet-editor";
import { BackButton } from "../../../../src/components/shell/back-button";

export default function NewSnippetPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-4">
        <BackButton fallbackHref="/dashboard" />
      </div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Create snippet</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Bundle one or more files with optional expiration and visibility controls.
        </p>
      </div>
      <SnippetEditor />
    </main>
  );
}
