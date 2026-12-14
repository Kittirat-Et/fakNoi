"use client";

import { Download } from "lucide-react";
import { downloadFile } from "../../lib/export/download";

export function DownloadButton({ filename, content }: { filename: string; content: string }) {
  return (
    <button
      type="button"
      onClick={() => downloadFile(filename, content)}
      className="inline-flex h-7 items-center gap-1.5 rounded-md border border-border bg-background px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
    >
      <Download className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
      <span>Download</span>
    </button>
  );
}
