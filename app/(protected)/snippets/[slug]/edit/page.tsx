import { BackButton } from "../../../../../src/components/shell/back-button";

export default async function EditSnippetPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-4">
        <BackButton fallbackHref={`/snippets/${slug}`} />
      </div>
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">Edit snippet</h1>
    </main>
  );
}
