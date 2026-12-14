"use client";

import { useState, useTransition } from "react";
import { createTeam } from "../../../../src/app/actions/teams";

export default function NewTeamPage() {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-12 sm:px-8 sm:py-16">
      <p className="mb-2 text-sm font-medium text-muted-foreground">Workspace</p>
      <h1 className="text-4xl font-semibold tracking-[-0.04em] sm:text-5xl">Create team</h1>
      <p className="mt-4 max-w-xl leading-7 text-muted-foreground">
        Bring related snippets together under one team.
      </p>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          startTransition(async () => {
            const result = await createTeam({ name });
            setMessage(result.ok ? "Team created" : result.error.message);
          });
        }}
        className="mt-8 max-w-xl space-y-6 border-t border-border pt-7"
      >
        <label className="block">
          <span className="mb-2 block text-sm font-medium">Team name</span>
          <input
            className="w-full rounded-lg border border-input bg-card px-3 py-3 text-foreground outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-ring"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </label>
        <button
          className="rounded-lg bg-primary px-5 py-3 font-medium text-primary-foreground transition-colors hover:bg-[#793824] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60"
          disabled={pending}
          type="submit"
        >
          {pending ? "Creating..." : "Create team"}
        </button>
        {message && (
          <p role="status" className="border-l-2 border-primary bg-card px-4 py-3 text-sm text-foreground">
            {message}
          </p>
        )}
      </form>
    </main>
  );
}
