"use client";

import { useState } from "react";

export function CopyButton({ content }: { content: string }) {
  const [message, setMessage] = useState("");
  return (
    <button
      type="button"
      className="rounded-md border px-3 py-1 text-sm"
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
