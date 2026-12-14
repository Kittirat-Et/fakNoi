import Link from "next/link";
import { Code2 } from "lucide-react";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold tracking-tight text-foreground"
          >
            <Code2 className="h-4 w-4 text-primary" aria-hidden="true" />
            <span>FakNoi</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/auth/sign-in"
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              Sign in
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex h-8 items-center rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
            >
              Open dashboard
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-4 py-16 sm:px-6">
        <div className="max-w-2xl">
          <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
            Store, version, and share code safely.
          </h1>
          <p className="mt-5 text-base leading-7 text-muted-foreground sm:text-lg">
            A quiet shared code drawer for small teams. Create private team snippets or
            expiring password-protected links with immutable versions, server-side
            highlighting, and one-click ZIP export.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              className="inline-flex h-10 items-center rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              href="/auth/sign-in"
            >
              Sign in
            </Link>
            <Link
              className="inline-flex h-10 items-center rounded-md border border-border bg-card px-5 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
              href="/dashboard"
            >
              Open dashboard
            </Link>
          </div>
        </div>

        <div className="mt-12 overflow-hidden rounded-lg border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border bg-muted/40 px-4 py-2.5">
            <div className="flex items-center gap-2.5">
              <span className="font-mono text-xs font-medium text-foreground">
                src/auth/verify.ts
              </span>
              <span className="rounded border border-border bg-background px-2 py-0.5 font-mono text-xs text-muted-foreground">
                typescript
              </span>
            </div>
            <div className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
              <span>v3</span>
              <span>Expires in 24h</span>
            </div>
          </div>
          <pre className="overflow-x-auto p-4 font-mono text-sm leading-relaxed text-foreground">
            <code>{`export async function verifySnippetAccess(slug: string, secret: string) {
  return await unlockPublicSnippet({ slug, password: secret });
}`}</code>
          </pre>
        </div>
      </main>
    </div>
  );
}
