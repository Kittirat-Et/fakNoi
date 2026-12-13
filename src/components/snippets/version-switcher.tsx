"use client";

import { useRouter } from "next/navigation";

export function VersionSwitcher({
  slug,
  versions,
  selectedVersion,
}: {
  slug: string;
  versions: Array<{ id: string; versionNumber: number }>;
  selectedVersion: number;
}) {
  const router = useRouter();
  return (
    <label className="flex items-center gap-2 text-sm">
      <span>Version</span>
      <select
        className="rounded-md border px-2 py-1"
        value={selectedVersion}
        onChange={(event) => router.push(`/snippets/${slug}?version=${event.target.value}`)}
      >
        {versions.map((version) => (
          <option key={version.id} value={version.versionNumber}>v{version.versionNumber}</option>
        ))}
      </select>
    </label>
  );
}
