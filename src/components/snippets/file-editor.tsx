"use client";

export interface EditableFile {
  filename: string;
  content: string;
}

export function FileEditor({
  files,
  onChange,
}: {
  files: EditableFile[];
  onChange: (files: EditableFile[]) => void;
}) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold">Files</h2>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">
          Add one or more text files to this snippet.
        </p>
      </div>
      {files.map((file, index) => (
        <fieldset className="space-y-4 border border-border bg-card p-4 sm:p-5" key={index}>
          <legend className="px-2 text-sm font-semibold text-foreground">File {index + 1}</legend>
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-foreground">Filename</span>
            <input
              aria-label={`Filename ${index + 1}`}
              className="w-full rounded-md border border-input bg-background px-3 py-2.5 font-mono text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              value={file.filename}
              onChange={(event) => {
                const next = [...files];
                next[index] = { ...next[index], filename: event.target.value };
                onChange(next);
              }}
            />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-foreground">Content</span>
            <textarea
              aria-label={`Content ${index + 1}`}
              className="min-h-56 w-full resize-y rounded-md border border-foreground/10 bg-foreground px-4 py-3 font-mono text-sm leading-6 text-background outline-none selection:bg-primary/40 focus-visible:ring-2 focus-visible:ring-input"
              value={file.content}
              spellCheck={false}
              onChange={(event) => {
                const next = [...files];
                next[index] = { ...next[index], content: event.target.value };
                onChange(next);
              }}
            />
          </label>
        </fieldset>
      ))}
      <button
        type="button"
        className="rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        onClick={() => onChange([...files, { filename: "", content: "" }])}
      >
        Add file
      </button>
    </section>
  );
}
