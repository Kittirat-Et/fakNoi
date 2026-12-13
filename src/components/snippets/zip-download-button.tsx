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
      className="rounded-md border px-3 py-1 text-sm"
      onClick={() => void downloadVersionZip(title, versionNumber, files)}
    >
      Download ZIP
    </button>
  );
}
