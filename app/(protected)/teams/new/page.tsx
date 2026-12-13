"use client";

import { useState, useTransition } from "react";
import { createTeam } from "../../../../src/app/actions/teams";

export default function NewTeamPage() {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  return (
    <main className="mx-auto max-w-md p-6">
      <h1 className="mb-6 text-2xl font-semibold">Create team</h1>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          startTransition(async () => {
            const result = await createTeam({ name });
            setMessage(result.ok ? "Team created" : result.error.message);
          });
        }}
        className="space-y-4"
      >
        <label className="block">
          <span className="mb-1 block text-sm font-medium">Team name</span>
          <input className="w-full rounded-md border px-3 py-2" value={name} onChange={(event) => setName(event.target.value)} />
        </label>
        <button className="rounded-md bg-black px-4 py-2 text-white" disabled={pending} type="submit">
          {pending ? "Creating..." : "Create team"}
        </button>
        {message && <p role="status">{message}</p>}
      </form>
    </main>
  );
}
