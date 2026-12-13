"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { PasswordUnlock } from "../../../src/components/share/password-unlock";
import { getPublicSnippetMetadata, type AuthorizedSnippetPayload } from "../../../src/app/actions/share";

export default function PublicSnippetPage() {
  const params = useParams<{ slug: string }>();
  const [metadata, setMetadata] = useState<{ title: string; description: string | null; protected: boolean } | null>(null);
  const [payload, setPayload] = useState<AuthorizedSnippetPayload | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getPublicSnippetMetadata(params.slug).then((result) => {
      if (result.ok) setMetadata(result.data);
      else setError(result.error.message);
    });
  }, [params.slug]);

  return (
    <main className="mx-auto max-w-3xl p-6">
      {error && <p role="alert">{error}</p>}
      {metadata && (
        <section>
          <h1 className="text-2xl font-semibold">{metadata.title}</h1>
          {metadata.description && <p className="mt-2 text-zinc-600">{metadata.description}</p>}
          {metadata.protected && !payload && (
            <PasswordUnlock slug={params.slug} onUnlocked={setPayload} />
          )}
          {payload && (
            <div className="mt-6 space-y-4">
              {payload.files.map((file) => (
                <article className="rounded-md border p-3" key={file.filename}>
                  <h2 className="font-mono text-sm">{file.filename}</h2>
                  <pre className="mt-2 overflow-x-auto"><code>{file.content}</code></pre>
                </article>
              ))}
            </div>
          )}
          {!metadata.protected && !payload && (
            <PasswordUnlock slug={params.slug} onUnlocked={setPayload} />
          )}
        </section>
      )}
    </main>
  );
}
