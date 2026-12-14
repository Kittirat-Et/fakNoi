"use client";

import { downloadFile } from "../../lib/export/download";

export function DownloadButton({ filename, content }: { filename: string; content: string }) {
  return (
    <button
      type="button"
      className="rounded-lg border border-border bg-background px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      onClick={() => downloadFile(filename, content)}
    >
      Download
    </button>
  );
}
