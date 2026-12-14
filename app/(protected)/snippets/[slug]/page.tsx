import { createClient } from "../../../../src/lib/supabase/server";
import { SnippetViewer } from "../../../../src/components/snippets/snippet-viewer";

export default async function SnippetPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ version?: string }>;
}) {
  const { slug } = await params;
  const { version } = await searchParams;
  const requestedVersion = Number(version ?? 0);
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return null;

  const { data: snippet } = await supabase
    .from("snippets")
    .select("id, title")
    .eq("slug", slug)
    .single();

  if (!snippet) {
    return (
      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-10 sm:px-8 sm:py-12">
        <p role="alert" className="border-l-2 border-destructive bg-card px-4 py-3 text-sm text-foreground">
          Snippet not found
        </p>
      </main>
    );
  }

  const { data: versions } = await supabase
    .from("snippet_versions")
    .select("id, version_number")
    .eq("snippet_id", snippet.id)
    .order("version_number", { ascending: true });

  const normalizedVersions = (versions ?? []).map((item) => ({
    id: item.id,
    versionNumber: item.version_number,
  }));
  const selected = normalizedVersions.find((item) => item.versionNumber === requestedVersion)
    ?? normalizedVersions.at(-1);

  if (!selected) {
    return (
      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-10 sm:px-8 sm:py-12">
        <p className="border-l-2 border-border bg-card px-4 py-3 text-sm text-muted-foreground">
          No versions available
        </p>
      </main>
    );
  }

  const { data: files } = await supabase
    .from("snippet_files")
    .select("filename, language, content")
    .eq("version_id", selected.id);

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-10 sm:px-8 sm:py-12">
      <SnippetViewer
        title={snippet.title}
        slug={slug}
        versions={normalizedVersions}
        selectedVersion={selected.versionNumber}
        files={files ?? []}
      />
    </main>
  );
}
