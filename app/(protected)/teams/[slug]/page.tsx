export default async function TeamPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12 sm:px-8 sm:py-16">
      <p className="mb-2 text-sm font-medium text-muted-foreground">Team workspace</p>
      <h1 className="break-words text-4xl font-semibold tracking-[-0.04em] sm:text-5xl">
        Team: {slug}
      </h1>
    </main>
  );
}
