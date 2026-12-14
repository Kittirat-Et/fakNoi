"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { MailCheck } from "lucide-react";
import { acceptInvitationById } from "../../app/actions/invitations";

export interface PendingInvitationItem {
  id: string;
  role: "editor" | "viewer";
  expiresAt: string;
}

export function PendingInvitations({
  invitations,
}: {
  invitations: PendingInvitationItem[];
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  if (invitations.length === 0) return null;

  function handleAccept(id: string) {
    setError("");
    startTransition(async () => {
      const result = await acceptInvitationById(id);
      if (result.ok) {
        if (result.data.teamSlug) {
          router.push(`/teams/${result.data.teamSlug}`);
        }
        router.refresh();
      } else {
        setError(result.error.message);
      }
    });
  }

  return (
    <section
      aria-label="Pending team invitations"
      className="mb-6 rounded-lg border border-primary/30 bg-card p-4"
    >
      <div className="mb-3 flex items-center gap-2">
        <MailCheck className="h-4 w-4 text-primary" aria-hidden="true" />
        <h2 className="text-sm font-semibold text-foreground">
          Pending team invitations
        </h2>
      </div>

      <ul className="divide-y divide-border">
        {invitations.map((inv) => (
          <li
            key={inv.id}
            className="flex flex-wrap items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
          >
            <div className="text-sm text-muted-foreground">
              <span>You were invited to join a team as </span>
              <span className="font-medium capitalize text-foreground">{inv.role}</span>
            </div>
            <button
              type="button"
              disabled={pending}
              onClick={() => handleAccept(inv.id)}
              className="inline-flex h-8 items-center rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {pending ? "Joining..." : "Accept"}
            </button>
          </li>
        ))}
      </ul>

      {error && (
        <p role="alert" className="mt-2 text-xs text-destructive">
          {error}
        </p>
      )}
    </section>
  );
}
