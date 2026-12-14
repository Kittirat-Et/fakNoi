"use client";

import React, { useState } from "react";
import { ChevronDown, ChevronRight, Files } from "lucide-react";

export function FileTabs({
  files,
  children,
}: {
  files: Array<{ filename: string }>;
  children: React.ReactNode;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [listOpen, setListOpen] = useState(false);

  const panels = React.Children.toArray(children);
  if (files.length === 0) return null;

  const safeIndex = activeIndex < files.length ? activeIndex : 0;
  const useCollapsibleList = files.length > 4;
  const useTabBar = files.length > 1 && files.length <= 4;

  return (
    <div className="space-y-3">
      {useTabBar && (
        <div
          role="tablist"
          aria-label="Snippet files"
          className="flex items-center gap-1 overflow-x-auto border-b border-border"
        >
          {files.map((file, index) => {
            const selected = index === safeIndex;
            return (
              <button
                key={file.filename}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveIndex(index)}
                className={`relative shrink-0 border-b-2 px-3 py-2 font-mono text-xs transition-colors focus-visible:outline-2 focus-visible:outline-ring ${
                  selected
                    ? "border-primary font-medium text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                {file.filename}
              </button>
            );
          })}
        </div>
      )}

      {useCollapsibleList && (
        <div className="overflow-hidden rounded-lg border border-border bg-card">
          <div className="flex items-center justify-between gap-3 px-3 py-2">
            <div className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
              <Files className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate font-mono text-foreground">
                {files[safeIndex].filename}
              </span>
              <span>({files.length} files)</span>
            </div>
            <button
              type="button"
              aria-expanded={listOpen}
              onClick={() => setListOpen((prev) => !prev)}
              className="inline-flex h-7 items-center gap-1.5 rounded-md border border-border bg-background px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
            >
              {listOpen ? (
                <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
              )}
              <span>{listOpen ? "Hide files" : "Show files"}</span>
            </button>
          </div>

          {listOpen && (
            <ul className="divide-y divide-border border-t border-border bg-background">
              {files.map((file, index) => {
                const selected = index === safeIndex;
                return (
                  <li key={file.filename}>
                    <button
                      type="button"
                      onClick={() => setActiveIndex(index)}
                      className={`flex w-full items-center justify-between px-3 py-2 text-left font-mono text-xs transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring ${
                        selected ? "bg-muted/70 font-medium text-primary" : "text-foreground"
                      }`}
                    >
                      <span>{file.filename}</span>
                      {selected && (
                        <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}

      <div>
        {panels.map((panel, index) => {
          const active = index === safeIndex;
          return (
            <div
              key={files[index]?.filename ?? index}
              hidden={!active}
              className={active ? undefined : "hidden"}
            >
              {panel}
            </div>
          );
        })}
      </div>
    </div>
  );
}
