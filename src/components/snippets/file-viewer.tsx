import { codeToHtml } from "shiki";
import { FileHeader } from "./file-header";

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
      themes: {
        light: "github-light",
        dark: "github-dark",
      },
    });
  } catch {
    highlighted = await codeToHtml(content, {
      lang: "text",
      themes: {
        light: "github-light",
        dark: "github-dark",
      },
    });
  }

  return (
    <article className="overflow-hidden rounded-lg border border-border bg-card">
      <FileHeader filename={filename} language={language} content={content} />
      <div className="overflow-x-auto bg-card" dangerouslySetInnerHTML={{ __html: highlighted }} />
    </article>
  );
}
