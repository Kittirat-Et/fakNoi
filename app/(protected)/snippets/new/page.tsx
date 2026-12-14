import { SnippetEditor } from "../../../../src/components/snippets/snippet-editor";

export default function NewSnippetPage() {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-12 sm:px-8 sm:py-16">
      <p className="mb-2 text-sm font-medium text-muted-foreground">Add something useful to your workspace</p>
      <h1 className="mb-8 text-4xl font-semibold tracking-[-0.04em] sm:text-5xl">Create snippet</h1>
      <SnippetEditor />
    </main>
  );
}
