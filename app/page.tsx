export default function Home() {
  return (
    <main className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-6xl flex-col justify-center px-6 py-16 sm:px-8 sm:py-24">
      <div className="max-w-4xl">
        <p className="mb-5 text-sm font-medium text-muted-foreground">
          Team code sharing
        </p>
        <h1 className="max-w-3xl text-5xl font-semibold leading-[1.04] tracking-[-0.045em] sm:text-7xl">
          Store, version, and share code safely.
        </h1>
        <p className="mt-7 max-w-2xl border-l-2 border-primary pl-5 text-lg leading-8 text-muted-foreground">
          Create private team snippets or protected public links with immutable
          versions, syntax highlighting, copy, download, and ZIP export.
        </p>
        <div className="mt-9 flex flex-wrap gap-3">
          <a
            className="rounded-lg bg-primary px-5 py-3 font-medium text-primary-foreground transition-colors hover:bg-[#793824] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            href="/auth/sign-in"
          >
            Sign in
          </a>
          <a
            className="rounded-lg border border-border bg-card px-5 py-3 font-medium text-foreground transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            href="/dashboard"
          >
            Open dashboard
          </a>
        </div>
      </div>
    </main>
  );
}
