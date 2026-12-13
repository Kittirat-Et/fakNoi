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
    <section>
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">{title}</h1>
        <div className="flex items-center gap-2">
          <VersionSwitcher slug={slug} versions={versions} selectedVersion={selectedVersion} />
          <ZipDownloadButton title={title} versionNumber={selectedVersion} files={files} />
        </div>
      </header>
      <div className="space-y-4">
        {files.map((file) => (
          <FileViewer key={file.filename} {...file} />
        ))}
      </div>
    </section>
  );
}
