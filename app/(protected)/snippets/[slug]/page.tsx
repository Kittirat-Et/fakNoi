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
    return <main className="mx-auto max-w-4xl p-6"><p role="alert">Snippet not found</p></main>;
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
    return <main className="mx-auto max-w-4xl p-6"><p>No versions available</p></main>;
  }

  const { data: files } = await supabase
    .from("snippet_files")
    .select("filename, language, content")
    .eq("version_id", selected.id);

  return (
    <main className="mx-auto max-w-4xl p-6">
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
