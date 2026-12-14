"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createSnippet } from "../../app/actions/snippets";
import { FileEditor } from "./file-editor";
import { ttlExpiration } from "../../lib/lifecycle/cleanup";

export interface EditorTeamOption {
  id: string;
  name: string;
  slug: string;
}

export function SnippetEditor({
  teams = [],
  initialTeamSlug,
}: {
  teams?: EditorTeamOption[];
  initialTeamSlug?: string;
}) {
  const router = useRouter();
  const matchedTeam = initialTeamSlug
    ? teams.find((team) => team.slug === initialTeamSlug)
    : undefined;

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [visibility, setVisibility] = useState<"private" | "team" | "public_link">(
    matchedTeam ? "team" : "private",
  );
  const [teamId, setTeamId] = useState(matchedTeam?.id ?? teams[0]?.id ?? "");
  const [ttl, setTtl] = useState<"none" | "1h" | "24h" | "7d" | "custom">("none");
  const [customExpiration, setCustomExpiration] = useState("");
  const [files, setFiles] = useState([{ filename: "index.txt", content: "" }]);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <form
      className="space-y-8"
      onSubmit={(event) => {
        event.preventDefault();
        startTransition(async () => {
          const response = await createSnippet({
            title,
            description,
            teamId: visibility === "team" ? teamId || null : null,
            visibility,
            expiresAt: ttl === "custom"
              ? customExpiration
                ? new Date(customExpiration).toISOString()
                : null
              : ttl === "none"
                ? null
                : ttlExpiration(ttl, new Date())?.toISOString() ?? null,
            files,
          });
          if (response.ok) {
            setResult({ ok: true, text: "Snippet created" });
            router.push(`/snippets/${response.data.slug}`);
            router.refresh();
          } else {
            setResult({ ok: false, text: response.error.message });
          }
        });
      }}
    >
      <div className="space-y-4 rounded-lg border border-border bg-card p-5">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-foreground">Title</span>
          <input
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-foreground">Description</span>
          <textarea
            rows={2}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-foreground">Visibility</span>
            <select
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              value={visibility}
              onChange={(event) => {
                const nextVisibility = event.target.value as typeof visibility;
                setVisibility(nextVisibility);
                if (nextVisibility === "team" && !teamId && teams[0]) {
                  setTeamId(teams[0].id);
                }
              }}
            >
              <option value="private">Private</option>
              <option value="team">Team</option>
              <option value="public_link">Public link</option>
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-foreground">Expiration</span>
            <select
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              value={ttl}
              onChange={(event) => setTtl(event.target.value as typeof ttl)}
            >
              <option value="none">No expiration</option>
              <option value="1h">1 hour</option>
              <option value="24h">24 hours</option>
              <option value="7d">7 days</option>
              <option value="custom">Custom timestamp</option>
            </select>
          </label>
        </div>

        {visibility === "team" && (
          <div>
            {teams.length > 0 ? (
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-foreground">Team</span>
                <select
                  aria-label="Team"
                  className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                  value={teamId}
                  onChange={(event) => setTeamId(event.target.value)}
                >
                  {teams.map((team) => (
                    <option key={team.id} value={team.id}>
                      {team.name}
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border bg-background px-3 py-2.5 text-sm">
                <span className="text-muted-foreground">
                  You need a team with editor or owner access to share team snippets.
                </span>
                <Link
                  href="/teams/new"
                  className="font-medium text-primary hover:underline"
                >
                  Create a team
                </Link>
              </div>
            )}
          </div>
        )}

        {ttl === "custom" && (
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-foreground">Expires at</span>
            <input
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              type="datetime-local"
              value={customExpiration}
              onChange={(event) => setCustomExpiration(event.target.value)}
            />
          </label>
        )}
      </div>

      <FileEditor files={files} onChange={setFiles} />

      <div className="flex flex-wrap items-center gap-3">
        <button
          className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          disabled={pending}
          type="submit"
        >
          {pending ? "Creating..." : "Create snippet"}
        </button>
        {result && (
          <p
            role="status"
            className={`text-sm ${result.ok ? "text-foreground" : "text-destructive"}`}
          >
            {result.text}
          </p>
        )}
      </div>
    </form>
  );
}
