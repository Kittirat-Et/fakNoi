"use client";

import { Archive } from "lucide-react";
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
      onClick={() => void downloadVersionZip(title, versionNumber, files)}
      className="inline-flex h-8 items-center gap-1.5 rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <Archive className="h-3.5 w-3.5" aria-hidden="true" />
      <span>Download ZIP</span>
    </button>
  );
}
