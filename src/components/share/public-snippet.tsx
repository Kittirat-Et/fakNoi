"use client";

import { useEffect, useState } from "react";
import { PasswordUnlock } from "./password-unlock";
import {
  getPublicSnippetMetadata,
  type AuthorizedSnippetPayload,
} from "../../app/actions/share";

export function PublicSnippet({ slug }: { slug: string }) {
  const [metadata, setMetadata] = useState<{
    title: string;
    description: string | null;
    protected: boolean;
  } | null>(null);
  const [payload, setPayload] = useState<AuthorizedSnippetPayload | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getPublicSnippetMetadata(slug).then((result) => {
      if (result.ok) setMetadata(result.data);
      else setError(result.error.message);
    });
  }, [slug]);

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-10 sm:px-8 sm:py-14">
      {error && (
        <p role="alert" className="mb-6 border-l-2 border-destructive bg-card px-4 py-3 text-sm text-foreground">
          {error}
        </p>
      )}
      {metadata && (
        <section className="space-y-7">
          <header className="border-b border-border pb-6">
            <p className="mb-2 text-sm font-medium text-muted-foreground">Shared snippet</p>
            <h1 className="break-words text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
              {metadata.title}
            </h1>
            {metadata.description && (
              <p className="mt-4 max-w-3xl break-words leading-7 text-muted-foreground">
                {metadata.description}
              </p>
            )}
          </header>
          {metadata.protected && !payload && (
            <PasswordUnlock slug={slug} onUnlocked={setPayload} />
          )}
          {payload && (
            <div className="space-y-5">
              {payload.files.map((file) => (
                <article className="overflow-hidden border border-border bg-card" key={file.filename}>
                  <h2 className="break-all border-b border-border px-4 py-3 font-mono text-sm text-muted-foreground">
                    {file.filename}
                  </h2>
                  <pre className="overflow-x-auto bg-foreground p-4 text-sm leading-6 text-background">
                    <code>{file.content}</code>
                  </pre>
                </article>
              ))}
            </div>
          )}
          {!metadata.protected && !payload && (
            <PasswordUnlock slug={slug} onUnlocked={setPayload} />
          )}
        </section>
      )}
    </main>
  );
}
