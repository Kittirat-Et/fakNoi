import type { Visibility } from "../../types/database";
import { FileTabs } from "./file-tabs";
import { FileViewer } from "./file-viewer";
import { SnippetToolbar } from "./snippet-toolbar";
import type { VersionOption } from "./version-switcher";

export function SnippetViewer({
  title,
  description,
  slug,
  visibility = "private",
  expiresAt = null,
  now,
  versions,
  selectedVersion,
  files,
}: {
  title: string;
  description?: string | null;
  slug: string;
  visibility?: Visibility;
  expiresAt?: string | null;
  now?: string;
  versions: VersionOption[];
  selectedVersion: number;
  files: Array<{ filename: string; language: string; content: string }>;
}) {
  return (
    <section>
      <SnippetToolbar
        title={title}
        description={description}
        slug={slug}
        visibility={visibility}
        expiresAt={expiresAt}
        now={now}
        selectedVersion={selectedVersion}
        versions={versions}
        files={files}
      />
      <FileTabs files={files.map((file) => ({ filename: file.filename }))}>
        {files.map((file) => (
          <FileViewer key={file.filename} {...file} />
        ))}
      </FileTabs>
    </section>
  );
}
