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
    <label className="flex items-center gap-2 text-sm text-muted-foreground">
      <span className="font-medium">Version</span>
      <select
        className="rounded-lg border border-input bg-card px-3 py-2 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
