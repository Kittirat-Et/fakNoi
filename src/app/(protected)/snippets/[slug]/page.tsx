export default async function SnippetPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return (
    <main className="mx-auto max-w-4xl p-6">
      <h1 className="text-2xl font-semibold">Snippet</h1>
      <p className="mt-2 text-sm text-zinc-600">Loading version: {slug}</p>
    </main>
  );
}
