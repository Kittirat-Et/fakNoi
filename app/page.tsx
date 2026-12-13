export default function Home() {
  return (
    <main className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-5xl flex-col justify-center px-6 py-16">
      <div className="max-w-3xl">
        <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-zinc-500">
          Team code sharing
        </p>
        <h1 className="text-5xl font-semibold tracking-tight sm:text-6xl">
          Store, version, and share code safely.
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-zinc-600">
          Create private team snippets or protected public links with immutable
          versions, syntax highlighting, copy, download, and ZIP export.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a
            className="rounded-md bg-black px-5 py-3 font-medium text-white"
            href="/auth/sign-in"
          >
            Sign in
          </a>
          <a
            className="rounded-md border px-5 py-3 font-medium"
            href="/dashboard"
          >
            Open dashboard
          </a>
        </div>
      </div>
    </main>
  );
}
