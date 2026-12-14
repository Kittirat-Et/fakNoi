import { FileCode2 } from "lucide-react";
import { CopyButton } from "./copy-button";
import { DownloadButton } from "./download-button";

export function countLines(content: string): number {
  if (content === "") return 1;
  return content.split(/\r?\n/).length;
}

export function FileHeader({
  filename,
  language,
  content,
}: {
  filename: string;
  language: string;
  content: string;
}) {
  const lines = countLines(content);
  const lineLabel = lines === 1 ? "1 line" : `${lines} lines`;

  return (
    <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/40 px-4 py-2.5">
      <div className="flex min-w-0 flex-wrap items-center gap-2.5">
        <FileCode2 className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        <h2 className="truncate font-mono text-sm font-medium text-foreground">{filename}</h2>
        <span className="rounded border border-border bg-background px-2 py-0.5 font-mono text-xs text-muted-foreground">
          {language}
        </span>
        <span className="font-mono text-xs text-muted-foreground">{lineLabel}</span>
      </div>
      <div className="flex items-center gap-2">
        <CopyButton content={content} />
        <DownloadButton filename={filename} content={content} />
      </div>
    </header>
  );
}
