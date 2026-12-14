"use client";

import { downloadVersionZip } from "../../lib/export/zip";

export function ZipDownloadButton({
  title,
  versionNumber,
  files,
}: {
  title: string;
  versionNumber: number;
  files: Array<{ filename: string; content: string }>;
}) {
  return (
    <button
      type="button"
      className="rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      onClick={() => void downloadVersionZip(title, versionNumber, files)}
    >
      Download ZIP
    </button>
  );
}
