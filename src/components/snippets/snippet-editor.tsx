"use client";

import { useState, useTransition } from "react";
import { createSnippet } from "../../app/actions/snippets";
import { FileEditor } from "./file-editor";
import { ttlExpiration } from "../../lib/lifecycle/cleanup";

export function SnippetEditor() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [visibility, setVisibility] = useState<"private" | "team" | "public_link">("private");
  const [teamId, setTeamId] = useState("");
  const [ttl, setTtl] = useState<"none" | "1h" | "24h" | "7d" | "custom">("none");
  const [customExpiration, setCustomExpiration] = useState("");
  const [files, setFiles] = useState([{ filename: "index.txt", content: "" }]);
  const [result, setResult] = useState("");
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
            teamId: teamId || null,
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
          setResult(response.ok ? "Snippet created" : response.error.message);
        });
      }}
    >
      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className="mb-5 text-lg font-semibold">Snippet details</legend>
        <label className="block">
          <span className="mb-2 block text-sm font-medium">Title</span>
          <input
            className="w-full rounded-lg border border-input bg-card px-3 py-3 text-foreground outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-ring"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm font-medium">Visibility</span>
          <select
            className="w-full rounded-lg border border-input bg-card px-3 py-3 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
            value={visibility}
            onChange={(event) => setVisibility(event.target.value as typeof visibility)}
          >
            <option value="private">Private</option>
            <option value="team">Team</option>
            <option value="public_link">Public link</option>
          </select>
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-2 block text-sm font-medium">Description</span>
          <textarea
            className="min-h-24 w-full rounded-lg border border-input bg-card px-3 py-3 text-foreground outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-ring"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </label>
        {visibility === "team" && (
          <label className="block sm:col-span-2">
            <span className="mb-2 block text-sm font-medium">Team ID</span>
            <input
              className="w-full rounded-lg border border-input bg-card px-3 py-3 text-foreground outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-ring"
              value={teamId}
              onChange={(event) => setTeamId(event.target.value)}
            />
          </label>
        )}
        <label className="block">
          <span className="mb-2 block text-sm font-medium">Expiration</span>
          <select
            className="w-full rounded-lg border border-input bg-card px-3 py-3 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
        {ttl === "custom" && (
          <label className="block">
            <span className="mb-2 block text-sm font-medium">Expires at</span>
            <input
              className="w-full rounded-lg border border-input bg-card px-3 py-3 text-foreground outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-ring"
              type="datetime-local"
              value={customExpiration}
              onChange={(event) => setCustomExpiration(event.target.value)}
            />
          </label>
        )}
      </fieldset>
      <FileEditor files={files} onChange={setFiles} />
      <button
        className="rounded-lg bg-primary px-5 py-3 font-medium text-primary-foreground transition-colors hover:bg-[#793824] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60"
        disabled={pending}
        type="submit"
      >
        {pending ? "Creating..." : "Create snippet"}
      </button>
      {result && (
        <p role="status" className="border-l-2 border-primary bg-card px-4 py-3 text-sm">
          {result}
        </p>
      )}
    </form>
  );
}
