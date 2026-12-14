import { FileViewer } from "./file-viewer";
import { ZipDownloadButton } from "./zip-download-button";
import { VersionSwitcher } from "./version-switcher";

export function SnippetViewer({
  title,
  slug,
  versions,
  selectedVersion,
  files,
}: {
  title: string;
  slug: string;
  versions: Array<{ id: string; versionNumber: number }>;
  selectedVersion: number;
  files: Array<{ filename: string; language: string; content: string }>;
}) {
  return (
    <section className="space-y-7">
      <header className="flex flex-col gap-5 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="mb-2 text-sm font-medium text-muted-foreground">Code snippet</p>
          <h1 className="break-words text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
            {title}
          </h1>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <VersionSwitcher slug={slug} versions={versions} selectedVersion={selectedVersion} />
          <ZipDownloadButton title={title} versionNumber={selectedVersion} files={files} />
        </div>
      </header>
      <div className="space-y-5">
        {files.map((file) => (
          <FileViewer key={file.filename} {...file} />
        ))}
      </div>
    </section>
  );
}
