"use client";

import { useState, useTransition } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";
import { unlockPublicSnippet, type AuthorizedSnippetPayload } from "../../app/actions/share";

export function PasswordUnlock({
  slug,
  onUnlocked,
}: {
  slug: string;
  onUnlocked: (payload: AuthorizedSnippetPayload) => void;
}) {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  function submitUnlock() {
    if (!password.trim()) {
      setMessage("Enter a password");
      return;
    }

    setMessage("");
    startTransition(async () => {
      const result = await unlockPublicSnippet({ slug, password });
      if (result.ok) {
        onUnlocked(result.data);
      } else {
        setMessage(result.error.message);
      }
    });
  }

  return (
    <div className="mx-auto mt-8 w-full max-w-md rounded-lg border border-border bg-card p-6 sm:p-8">
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-md border border-border bg-background text-primary">
          <Lock className="h-4 w-4" aria-hidden="true" />
        </div>
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-foreground">
            Unlock snippet
          </h2>
          <p className="text-xs text-muted-foreground">
            Enter the shared password to view files.
          </p>
        </div>
      </div>

      <form
        aria-label="Unlock snippet"
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          submitUnlock();
        }}
      >
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-foreground">Password</span>
          <div className="relative flex items-center">
            <input
              className="h-10 w-full rounded-md border border-input bg-background pr-10 pl-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              type={showPassword ? "text" : "password"}
              value={password}
              autoComplete="current-password"
              onChange={(event) => {
                setPassword(event.target.value);
                if (message) setMessage("");
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  submitUnlock();
                }
              }}
            />
            <button
              type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-2 inline-flex h-7 w-7 items-center justify-center rounded text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </label>

        {message && (
          <p
            role="alert"
            className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            {message}
          </p>
        )}

        <button
          className="inline-flex h-10 w-full items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          disabled={pending}
          type="submit"
        >
          {pending ? "Unlocking..." : "Unlock"}
        </button>
      </form>
    </div>
  );
}
