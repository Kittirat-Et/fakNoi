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
      className="space-y-6"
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
      <label className="block">
        <span className="mb-1 block text-sm font-medium">Title</span>
        <input className="w-full rounded-md border px-3 py-2" value={title} onChange={(event) => setTitle(event.target.value)} />
      </label>
      <label className="block">
        <span className="mb-1 block text-sm font-medium">Description</span>
        <textarea className="w-full rounded-md border px-3 py-2" value={description} onChange={(event) => setDescription(event.target.value)} />
      </label>
      <label className="block">
        <span className="mb-1 block text-sm font-medium">Visibility</span>
        <select className="rounded-md border px-3 py-2" value={visibility} onChange={(event) => setVisibility(event.target.value as typeof visibility)}>
          <option value="private">Private</option>
          <option value="team">Team</option>
          <option value="public_link">Public link</option>
        </select>
      </label>
      {visibility === "team" && (
        <label className="block">
          <span className="mb-1 block text-sm font-medium">Team ID</span>
          <input className="w-full rounded-md border px-3 py-2" value={teamId} onChange={(event) => setTeamId(event.target.value)} />
        </label>
      )}
      <label className="block">
        <span className="mb-1 block text-sm font-medium">Expiration</span>
        <select className="rounded-md border px-3 py-2" value={ttl} onChange={(event) => setTtl(event.target.value as typeof ttl)}>
          <option value="none">No expiration</option>
          <option value="1h">1 hour</option>
          <option value="24h">24 hours</option>
          <option value="7d">7 days</option>
          <option value="custom">Custom timestamp</option>
        </select>
      </label>
      {ttl === "custom" && (
        <label className="block">
          <span className="mb-1 block text-sm font-medium">Expires at</span>
          <input className="w-full rounded-md border px-3 py-2" type="datetime-local" value={customExpiration} onChange={(event) => setCustomExpiration(event.target.value)} />
        </label>
      )}
      <FileEditor files={files} onChange={setFiles} />
      <button className="rounded-md bg-black px-4 py-2 text-white" disabled={pending} type="submit">
        {pending ? "Creating..." : "Create snippet"}
      </button>
      {result && <p role="status">{result}</p>}
    </form>
  );
}
