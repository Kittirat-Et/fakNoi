import { codeToHtml } from "shiki";
import { CopyButton } from "./copy-button";
import { DownloadButton } from "./download-button";

export async function FileViewer({
  filename,
  language,
  content,
}: {
  filename: string;
  language: string;
  content: string;
}) {
  let highlighted: string;
  try {
    highlighted = await codeToHtml(content, {
      lang: language === "text" ? "text" : language,
      theme: "github-dark",
    });
  } catch {
    highlighted = await codeToHtml(content, { lang: "text", theme: "github-dark" });
  }

  return (
    <article className="overflow-hidden border border-border bg-card">
      <header className="flex flex-col gap-3 border-b border-border bg-card px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="min-w-0 break-all font-mono text-sm text-muted-foreground">{filename}</h2>
        <div className="flex shrink-0 gap-2">
          <CopyButton content={content} />
          <DownloadButton filename={filename} content={content} />
        </div>
      </header>
      <div className="overflow-x-auto" dangerouslySetInnerHTML={{ __html: highlighted }} />
    </article>
  );
}
