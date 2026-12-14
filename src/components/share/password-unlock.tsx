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
      className="max-w-md space-y-5 border-l-2 border-primary pl-5"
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
        <span className="mb-2 block text-sm font-medium text-foreground">Password</span>
        <input
          className="w-full rounded-lg border border-input bg-card px-3 py-3 text-foreground outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-ring"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </label>
      <button
        className="rounded-lg bg-primary px-4 py-3 font-medium text-primary-foreground transition-colors hover:bg-[#793824] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60"
        disabled={pending}
        type="submit"
      >
        Unlock
      </button>
      {message && (
        <p role="alert" className="border-l-2 border-destructive bg-card px-4 py-3 text-sm text-foreground">
          {message}
        </p>
      )}
    </form>
  );
}
