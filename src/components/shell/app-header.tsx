"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Code2, Menu, Moon, Plus, Sun, X } from "lucide-react";

export interface HeaderTeam {
  name: string;
  slug: string;
}

export function AppHeader({
  userLabel,
  teams,
  activeTeamSlug = "",
}: {
  userLabel: string;
  teams: HeaderTeam[];
  activeTeamSlug?: string;
}) {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("theme");
      if (stored === "dark" || stored === "light") {
        document.documentElement.classList.toggle("dark", stored === "dark");
      } else if (typeof window.matchMedia === "function") {
        const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
        document.documentElement.classList.toggle("dark", prefersDark);
      }
    } catch {
      // Ignore storage access errors in restricted environments
    }
  }, []);

  function handleTeamChange(nextSlug: string) {
    setMobileOpen(false);
    router.push(nextSlug ? `/teams/${nextSlug}` : "/dashboard");
  }

  function handleToggleTheme() {
    const nextDark = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", nextDark);
    try {
      localStorage.setItem("theme", nextDark ? "dark" : "light");
    } catch {
      // Ignore storage access errors in restricted environments
    }
  }

  return (
    <header className="sticky top-0 z-30 w-full border-b border-border bg-card/95 backdrop-blur-xs">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-5">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 text-sm font-semibold tracking-tight text-foreground hover:text-primary transition-colors"
          >
            <Code2 className="h-4 w-4 text-primary" aria-hidden="true" />
            <span>FakNoi</span>
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-4 md:flex">
            <Link
              href="/dashboard"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Snippets
            </Link>
            <label className="inline-flex items-center gap-2 text-sm">
              <span className="sr-only">Team</span>
              <select
                aria-label="Team"
                value={activeTeamSlug}
                onChange={(event) => handleTeamChange(event.target.value)}
                className="h-8 rounded-md border border-border bg-background px-2.5 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              >
                <option value="">Personal</option>
                {teams.map((team) => (
                  <option key={team.slug} value={team.slug}>
                    {team.name}
                  </option>
                ))}
              </select>
            </label>
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <span className="hidden max-w-44 truncate text-sm text-muted-foreground md:inline-block">
            {userLabel}
          </span>

          <Link
            href="/snippets/new"
            className="inline-flex h-8 items-center gap-1.5 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>New snippet</span>
          </Link>

          <button
            type="button"
            aria-label="Toggle theme"
            onClick={handleToggleTheme}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          >
            <Moon className="h-4 w-4 dark:hidden" aria-hidden="true" />
            <Sun className="hidden h-4 w-4 dark:block" aria-hidden="true" />
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring md:hidden"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <nav
        aria-label="Mobile"
        hidden={!mobileOpen}
        className="border-t border-border bg-card px-4 py-3 md:hidden"
      >
        <div className="mx-auto flex max-w-5xl flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <Link
              href="/dashboard"
              onClick={() => setMobileOpen(false)}
              className="text-sm font-medium text-foreground hover:text-primary"
            >
              Snippets
            </Link>
          </div>
          <label className="flex items-center justify-between gap-2 text-sm">
            <span className="text-muted-foreground">Workspace</span>
            <select
              aria-label="Workspace"
              value={activeTeamSlug}
              onChange={(event) => handleTeamChange(event.target.value)}
              className="h-8 min-w-40 rounded-md border border-border bg-background px-2.5 text-sm text-foreground"
            >
              <option value="">Personal</option>
              {teams.map((team) => (
                <option key={team.slug} value={team.slug}>
                  {team.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </nav>
    </header>
  );
}
