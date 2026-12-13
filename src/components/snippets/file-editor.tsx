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
    <div className="space-y-4">
      {files.map((file, index) => (
        <fieldset className="space-y-2 rounded-md border p-3" key={index}>
          <legend className="px-1 text-sm font-medium">File {index + 1}</legend>
          <input
            aria-label={`Filename ${index + 1}`}
            className="w-full rounded-md border px-3 py-2"
            value={file.filename}
            onChange={(event) => {
              const next = [...files];
              next[index] = { ...next[index], filename: event.target.value };
              onChange(next);
            }}
          />
          <textarea
            aria-label={`Content ${index + 1}`}
            className="min-h-40 w-full rounded-md border px-3 py-2 font-mono"
            value={file.content}
            onChange={(event) => {
              const next = [...files];
              next[index] = { ...next[index], content: event.target.value };
              onChange(next);
            }}
          />
        </fieldset>
      ))}
      <button
        type="button"
        className="rounded-md border px-3 py-2"
        onClick={() => onChange([...files, { filename: "", content: "" }])}
      >
        Add file
      </button>
    </div>
  );
}
