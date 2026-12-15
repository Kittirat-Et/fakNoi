"use client";

import { Clock } from "lucide-react";
import { DeleteSnippetButton } from "./delete-snippet-button";
import { VersionSwitcher, type VersionOption } from "./version-switcher";
import { ZipDownloadButton } from "./zip-download-button";

export function formatExpirationLabel(expiresAt: string | null, nowIso?: string): string {
  if (!expiresAt) return "No expiration";
  const expiresMs = new Date(expiresAt).getTime();
  const nowMs = nowIso ? new Date(nowIso).getTime() : Date.now();
  const diffMs = expiresMs - nowMs;
  if (Number.isNaN(expiresMs) || diffMs <= 0) return "Expired";

  const days = Math.floor(diffMs / 86_400_000);
  if (days >= 1) return `Expires in ${days}d`;

  const hours = Math.floor(diffMs / 3_600_000);
  if (hours >= 1) return `Expires in ${hours}h`;

  const minutes = Math.max(1, Math.floor(diffMs / 60_000));
  return `Expires in ${minutes}m`;
}

export function SnippetToolbar({
  title,
  description,
  slug,
  snippetId,
  canDelete = false,
  deleteRedirectTo = "/dashboard",
  visibility: _visibility,
  expiresAt,
  now,
  selectedVersion,
  versions,
  files,
}: {
  title: string;
  description?: string | null;
  slug: string;
  snippetId?: string;
  canDelete?: boolean;
  deleteRedirectTo?: string;
  visibility?: string;
  expiresAt: string | null;
  now?: string;
  selectedVersion: number;
  versions: VersionOption[];
  files: Array<{ filename: string; content: string }>;
}) {
  const expirationText = formatExpirationLabel(expiresAt, now);

  return (
    <header className="mb-6 border-b border-border pb-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">{title}</h1>
          {description && (
            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{expirationText}</span>
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {versions.length > 0 && (
            <VersionSwitcher
              slug={slug}
              versions={versions}
              selectedVersion={selectedVersion}
            />
          )}
          <ZipDownloadButton
            title={title}
            versionNumber={selectedVersion}
            files={files}
          />
          {canDelete && snippetId && (
            <DeleteSnippetButton
              snippetId={snippetId}
              redirectTo={deleteRedirectTo}
            />
          )}
        </div>
      </div>
    </header>
  );
}
