"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createTeam } from "../../../../src/app/actions/teams";
import { BackButton } from "../../../../src/components/shell/back-button";

export default function NewTeamPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <main className="mx-auto w-full max-w-md px-4 py-12 sm:px-6">
      <div className="mb-4">
        <BackButton fallbackHref="/dashboard" />
      </div>
      <section className="rounded-lg border border-border bg-card p-6 sm:p-8">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">Create team</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Set up a shared workspace for your collaborators.
        </p>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            startTransition(async () => {
              const response = await createTeam({ name });
              if (response.ok) {
                setResult({ ok: true, text: "Team created" });
                router.push(`/teams/${response.data.slug}`);
                router.refresh();
              } else {
                setResult({ ok: false, text: response.error.message });
              }
            });
          }}
          className="mt-5 space-y-4"
        >
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-foreground">Team name</span>
            <input
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </label>
          <button
            className="inline-flex h-10 w-full items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            disabled={pending}
            type="submit"
          >
            {pending ? "Creating..." : "Create team"}
          </button>
          {result && (
            <p
              role="status"
              className={`text-sm ${result.ok ? "text-foreground" : "text-destructive"}`}
            >
              {result.text}
            </p>
          )}
        </form>
      </section>
    </main>
  );
}
