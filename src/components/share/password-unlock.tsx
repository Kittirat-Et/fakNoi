"use client";

import { useState, useTransition } from "react";
import { unlockPublicSnippet, type AuthorizedSnippetPayload } from "../../app/actions/share";

export function PasswordUnlock({
  slug,
  onUnlocked,
}: {
  slug: string;
  onUnlocked: (payload: AuthorizedSnippetPayload) => void;
}) {
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  return (
    <form
      className="space-y-3"
      onSubmit={(event) => {
        event.preventDefault();
        startTransition(async () => {
          const result = await unlockPublicSnippet({ slug, password });
          if (result.ok) onUnlocked(result.data);
          else setMessage(result.error.message);
        });
      }}
    >
      <label className="block">
        <span className="mb-1 block text-sm font-medium">Password</span>
        <input
          className="w-full rounded-md border px-3 py-2"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </label>
      <button className="rounded-md bg-black px-4 py-2 text-white" disabled={pending} type="submit">
        Unlock
      </button>
      {message && <p role="alert">{message}</p>}
    </form>
  );
}
