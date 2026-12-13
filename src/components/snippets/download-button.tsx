"use client";

import { downloadFile } from "../../lib/export/download";

export function DownloadButton({ filename, content }: { filename: string; content: string }) {
  return (
    <button type="button" className="rounded-md border px-3 py-1 text-sm" onClick={() => downloadFile(filename, content)}>
      Download
    </button>
  );
}
