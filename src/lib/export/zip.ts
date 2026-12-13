import JSZip from "jszip";
import { saveAs } from "file-saver";

export function buildSafeZipName(title: string, versionNumber: number): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80) || "snippet";
  return `${base}-v${versionNumber}.zip`;
}

export function buildZipEntries(
  files: Array<{ filename: string; content: string }>,
): Array<[string, string]> {
  return files.map((file) => [file.filename, file.content]);
}

export async function downloadVersionZip(
  title: string,
  versionNumber: number,
  files: Array<{ filename: string; content: string }>,
): Promise<void> {
  const zip = new JSZip();
  for (const [filename, content] of buildZipEntries(files)) {
    zip.file(filename, content);
  }
  const blob = await zip.generateAsync({ type: "blob" });
  saveAs(blob, buildSafeZipName(title, versionNumber));
}
