import { createClient } from "../../../../src/lib/supabase/server";
import { redirect } from "next/navigation";
import { isExpired } from "../../../../src/lib/lifecycle/cleanup";
import { BackButton } from "../../../../src/components/shell/back-button";
import { SnippetViewer } from "../../../../src/components/snippets/snippet-viewer";
import { ExpiredScreen } from "../../../../src/components/status/expired-screen";
import { NotFoundScreen } from "../../../../src/components/status/not-found-screen";
import type { Visibility } from "../../../../src/types/database";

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
  if (!auth.user) redirect(`/s/${slug}`);

  const { data: snippet } = await supabase
    .from("snippets")
    .select("id, title, description, visibility, expires_at, owner_id, team_id")
    .eq("slug", slug)
    .single();

  if (!snippet) {
    return <NotFoundScreen />;
  }

  const now = new Date();
  if (isExpired(snippet.expires_at, now)) {
    return <ExpiredScreen />;
  }

  const canDelete = snippet.owner_id === auth.user.id;

  const { data: versions } = await supabase
    .from("snippet_versions")
    .select("id, version_number, commit_message, created_at")
    .eq("snippet_id", snippet.id)
    .order("version_number", { ascending: true });

  const normalizedVersions = (versions ?? []).map((item) => ({
    id: item.id,
    versionNumber: item.version_number,
    commitMessage: item.commit_message,
    createdAt: item.created_at,
  }));
  const selected = normalizedVersions.find((item) => item.versionNumber === requestedVersion)
    ?? normalizedVersions.at(-1);

  if (!selected) {
    return <NotFoundScreen />;
  }

  const { data: files } = await supabase
    .from("snippet_files")
    .select("filename, language, content")
    .eq("version_id", selected.id);

  const fallbackHref = "/dashboard";

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-4">
        <BackButton fallbackHref={fallbackHref} />
      </div>
      <SnippetViewer
        title={snippet.title}
        description={snippet.description}
        slug={slug}
        snippetId={snippet.id}
        canDelete={canDelete}
        deleteRedirectTo={fallbackHref}
        visibility={snippet.visibility as Visibility}
        expiresAt={snippet.expires_at}
        now={now.toISOString()}
        versions={normalizedVersions}
        selectedVersion={selected.versionNumber}
        files={files ?? []}
      />
    </main>
  );
}
