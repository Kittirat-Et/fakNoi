"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deleteSnippet } from "../../app/actions/snippets";

export function DeleteSnippetButton({
  snippetId,
  redirectTo = "/dashboard",
}: {
  snippetId: string;
  redirectTo?: string;
}) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function handleConfirmDelete() {
    setError("");
    startTransition(async () => {
      const result = await deleteSnippet({ snippetId });
      if (result.ok) {
        router.push(redirectTo);
        router.refresh();
      } else {
        setError(result.error.message);
      }
    });
  }

  return (
    <div className="flex flex-col items-end gap-1.5">
      {!confirming ? (
        <button
          type="button"
          onClick={() => {
            setError("");
            setConfirming(true);
          }}
          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-background px-2.5 text-xs font-medium text-destructive transition-colors hover:bg-destructive/10 focus-visible:outline-2 focus-visible:outline-ring"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Delete</span>
        </button>
      ) : (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={pending}
            onClick={handleConfirmDelete}
            className="inline-flex h-8 items-center gap-1.5 rounded-md bg-destructive px-2.5 text-xs font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-ring"
          >
            {pending ? "Deleting..." : "Confirm delete"}
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => {
              setConfirming(false);
              setError("");
            }}
            className="inline-flex h-8 items-center rounded-md border border-border bg-background px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
          >
            Cancel
          </button>
        </div>
      )}
      {error && (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
