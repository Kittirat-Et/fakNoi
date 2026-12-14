"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Users } from "lucide-react";
import { acceptTeamInvitation } from "../../app/actions/invitations";

export function InviteAcceptCard({ token }: { token: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function handleAccept() {
    setError("");
    startTransition(async () => {
      const result = await acceptTeamInvitation(token);
      if (result.ok) {
        router.push("/dashboard");
        router.refresh();
      } else {
        setError(result.error.message);
      }
    });
  }

  return (
    <section className="w-full rounded-lg border border-border bg-card p-6 text-center sm:p-8">
      <div className="mx-auto mb-4 flex h-10 w-10 items-center justify-center rounded-md border border-border bg-background text-primary">
        <Users className="h-5 w-5" aria-hidden="true" />
      </div>
      <h1 className="text-xl font-semibold tracking-tight text-foreground">
        Accept team invitation
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Join this team workspace to view and collaborate on shared snippets.
      </p>
      {error && (
        <p
          role="alert"
          className="mt-4 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {error}
        </p>
      )}
      <button
        type="button"
        disabled={pending || !token.trim()}
        onClick={handleAccept}
        className="mt-6 inline-flex h-10 w-full items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
      >
        {pending ? "Joining team..." : "Accept invitation"}
      </button>
    </section>
  );
}
