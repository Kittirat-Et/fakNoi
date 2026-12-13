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
    <article className="overflow-hidden rounded-md border">
      <header className="flex items-center justify-between border-b px-3 py-2">
        <h2 className="font-mono text-sm">{filename}</h2>
        <div className="flex gap-2">
          <CopyButton content={content} />
          <DownloadButton filename={filename} content={content} />
        </div>
      </header>
      <div dangerouslySetInnerHTML={{ __html: highlighted }} />
    </article>
  );
}
