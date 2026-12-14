import Link from "next/link";
import { ArrowLeft, ClockAlert } from "lucide-react";

export function ExpiredScreen() {
  return (
    <main className="mx-auto flex min-h-[65vh] w-full max-w-md items-center justify-center px-4 py-12">
      <section className="w-full rounded-lg border border-border bg-card p-6 text-center sm:p-8">
        <div className="mx-auto mb-4 flex h-10 w-10 items-center justify-center rounded-md border border-border bg-background text-muted-foreground">
          <ClockAlert className="h-5 w-5" aria-hidden="true" />
        </div>
        <p className="font-mono text-xs text-muted-foreground">410</p>
        <h1 className="mt-1 text-xl font-semibold tracking-tight text-foreground">
          This link has expired
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          This snippet passed its expiration window and its contents are no longer available.
        </p>
        <Link
          href="/dashboard"
          className="mt-6 inline-flex h-9 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to dashboard</span>
        </Link>
      </section>
    </main>
  );
}
