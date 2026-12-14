"use client";

import { useRouter } from "next/navigation";
import { History } from "lucide-react";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export interface VersionOption {
  id: string;
  versionNumber: number;
  createdAt?: string;
  commitMessage?: string | null;
}

export function formatUtcTimestamp(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const month = MONTHS[d.getUTCMonth()];
  const day = d.getUTCDate();
  const year = d.getUTCFullYear();
  const hours = String(d.getUTCHours()).padStart(2, "0");
  const minutes = String(d.getUTCMinutes()).padStart(2, "0");
  return `${month} ${day}, ${year} ${hours}:${minutes} UTC`;
}

export function formatVersionLabel(version: VersionOption): string {
  const parts = [`v${version.versionNumber}`];
  if (version.createdAt) {
    parts.push(formatUtcTimestamp(version.createdAt));
  }
  if (version.commitMessage?.trim()) {
    parts.push(version.commitMessage.trim());
  }
  return parts.join(", ");
}

export function VersionSwitcher({
  slug,
  versions,
  selectedVersion,
}: {
  slug: string;
  versions: VersionOption[];
  selectedVersion: number;
}) {
  const router = useRouter();
  return (
    <label className="inline-flex items-center gap-2 text-sm">
      <History className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
      <span className="sr-only">Version</span>
      <select
        aria-label="Version"
        className="h-8 max-w-72 rounded-md border border-border bg-background px-2.5 font-mono text-xs text-foreground focus-visible:outline-2 focus-visible:outline-ring"
        value={selectedVersion}
        onChange={(event) => router.push(`/snippets/${slug}?version=${event.target.value}`)}
      >
        {versions.map((version) => (
          <option key={version.id} value={version.versionNumber}>
            {formatVersionLabel(version)}
          </option>
        ))}
      </select>
    </label>
  );
}
