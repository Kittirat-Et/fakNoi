"use client";

import { useEffect, useState } from "react";
import {
  getPublicSnippetMetadata,
  type AuthorizedSnippetPayload,
} from "../../app/actions/share";
import { CodeViewerSkeleton } from "../shell/skeletons";
import { ExpiredScreen } from "../status/expired-screen";
import { NotFoundScreen } from "../status/not-found-screen";
import { FileHeader } from "../snippets/file-header";
import { FileTabs } from "../snippets/file-tabs";
import { SnippetToolbar } from "../snippets/snippet-toolbar";

export function PublicSnippet({ slug }: { slug: string }) {
  const [payload, setPayload] = useState<AuthorizedSnippetPayload | null>(null);
  const [errorCode, setErrorCode] = useState<"NOT_FOUND" | "EXPIRED" | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getPublicSnippetMetadata(slug)
      .then((result) => {
        if (!active) return;
        if (result.ok) {
          setPayload(result.data);
          setErrorCode(null);
        } else {
          setErrorCode(result.error.code);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
        <CodeViewerSkeleton />
      </main>
    );
  }

  if (errorCode === "EXPIRED") return <ExpiredScreen />;
  if (errorCode || !payload) return <NotFoundScreen />;

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
      <section>
        <SnippetToolbar
          title={payload.title}
          description={payload.description}
          slug={slug}
          expiresAt={null}
          selectedVersion={1}
          versions={[]}
          files={payload.files}
        />
        <FileTabs files={payload.files.map((file) => ({ filename: file.filename }))}>
          {payload.files.map((file) => (
            <article
              key={file.filename}
              className="overflow-hidden rounded-lg border border-border bg-card"
            >
              <FileHeader
                filename={file.filename}
                language={file.language}
                content={file.content}
              />
              <pre className="overflow-x-auto bg-card p-4 font-mono text-sm leading-relaxed text-foreground">
                <code>{file.content}</code>
              </pre>
            </article>
          ))}
        </FileTabs>
      </section>
    </main>
  );
}
