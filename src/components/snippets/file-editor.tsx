"use client";

import { Plus, Trash2 } from "lucide-react";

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
        <fieldset
          className="overflow-hidden rounded-lg border border-border bg-card"
          key={index}
        >
          <legend className="sr-only">File {index + 1}</legend>
          <div className="flex items-center justify-between gap-2 border-b border-border bg-muted/40 px-4 py-2.5">
            <span className="text-xs font-medium text-muted-foreground">
              File {index + 1}
            </span>
            {files.length > 1 && (
              <button
                type="button"
                aria-label={`Remove file ${index + 1}`}
                onClick={() => onChange(files.filter((_, i) => i !== index))}
                className="inline-flex h-7 items-center gap-1 rounded-md border border-border bg-background px-2 text-xs text-muted-foreground transition-colors hover:text-destructive"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Remove</span>
              </button>
            )}
          </div>
          <div className="space-y-3 p-4">
            <input
              aria-label={`Filename ${index + 1}`}
              placeholder="src/index.ts"
              className="h-9 w-full rounded-md border border-input bg-background px-3 font-mono text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              value={file.filename}
              onChange={(event) => {
                const next = [...files];
                next[index] = { ...next[index], filename: event.target.value };
                onChange(next);
              }}
            />
            <textarea
              aria-label={`Content ${index + 1}`}
              placeholder="Paste or type your code here..."
              className="min-h-48 w-full rounded-md border border-input bg-background p-3 font-mono text-sm leading-relaxed text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              value={file.content}
              onChange={(event) => {
                const next = [...files];
                next[index] = { ...next[index], content: event.target.value };
                onChange(next);
              }}
            />
          </div>
        </fieldset>
      ))}
      <button
        type="button"
        className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-card px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
        onClick={() => onChange([...files, { filename: "", content: "" }])}
      >
        <Plus className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
        <span>Add file</span>
      </button>
    </section>
  );
}
