"use client";

import { useState } from "react";

export function CopyButton({ content }: { content: string }) {
  const [message, setMessage] = useState("");
  return (
    <button
      type="button"
      className="rounded-lg border border-border bg-background px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(content);
          setMessage("Copied");
        } catch {
          setMessage("Copy failed");
        }
      }}
    >
      {message || "Copy"}
    </button>
  );
}
