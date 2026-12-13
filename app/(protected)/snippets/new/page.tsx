import { SnippetEditor } from "../../../../src/components/snippets/snippet-editor";

export default function NewSnippetPage() {
  return (
    <main className="mx-auto max-w-4xl p-6">
      <h1 className="mb-6 text-2xl font-semibold">Create snippet</h1>
      <SnippetEditor />
    </main>
  );
}
