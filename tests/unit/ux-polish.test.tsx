import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CopyButton } from "../../src/components/snippets/copy-button";
import { FileHeader } from "../../src/components/snippets/file-header";
import { FileTabs } from "../../src/components/snippets/file-tabs";
import { PasswordUnlock } from "../../src/components/share/password-unlock";
import { SnippetToolbar } from "../../src/components/snippets/snippet-toolbar";
import { SnippetList } from "../../src/components/snippets/snippet-list";
import { PublicSnippet } from "../../src/components/share/public-snippet";
import { SnippetListSkeleton, CodeViewerSkeleton } from "../../src/components/shell/skeletons";
import { AppHeader } from "../../src/components/shell/app-header";
import { BackButton } from "../../src/components/shell/back-button";
import { NotFoundScreen } from "../../src/components/status/not-found-screen";
import { ExpiredScreen } from "../../src/components/status/expired-screen";

const { push, back, unlockPublicSnippet, getPublicSnippetMetadata } = vi.hoisted(() => ({
  push: vi.fn(),
  back: vi.fn(),
  unlockPublicSnippet: vi.fn(),
  getPublicSnippetMetadata: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, back }),
  usePathname: () => "/dashboard",
}));

vi.mock("../../src/app/actions/share", () => ({
  unlockPublicSnippet,
  getPublicSnippetMetadata,
}));

describe("copy feedback", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    Object.assign(navigator, {
      clipboard: { writeText: vi.fn().mockResolvedValue(undefined) },
    });
  });

  it("shows Copied! for 2 seconds after a successful copy", async () => {
    render(<CopyButton content="const n = 1" />);
    fireEvent.click(screen.getByRole("button", { name: "Copy" }));
    await act(async () => {
      await Promise.resolve();
    });
    expect(screen.getByRole("button", { name: "Copied!" })).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.getByRole("button", { name: "Copy" })).toBeInTheDocument();
    vi.useRealTimers();
  });
});

describe("file header", () => {
  it("shows the filename, language, line count, copy, and download", () => {
    render(<FileHeader filename="src/app.ts" language="typescript" content={"one\ntwo\nthree"} />);
    expect(screen.getByRole("heading", { name: "src/app.ts" })).toBeInTheDocument();
    expect(screen.getByText("typescript")).toBeInTheDocument();
    expect(screen.getByText("3 lines")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Copy" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Download" })).toBeInTheDocument();
  });
});

describe("file navigation", () => {
  it("switches visible file panels from the tab bar", () => {
    render(
      <FileTabs files={[{ filename: "a.ts" }, { filename: "b.ts" }]}>
        <p>alpha</p>
        <p>beta</p>
      </FileTabs>,
    );
    expect(screen.getByText("alpha")).toBeVisible();
    expect(screen.getByText("beta")).not.toBeVisible();
    fireEvent.click(screen.getByRole("tab", { name: "b.ts" }));
    expect(screen.getByText("beta")).toBeVisible();
    expect(screen.getByText("alpha")).not.toBeVisible();
  });

  it("uses a collapsible file list when there are more than four files", () => {
    const files = ["a.ts", "b.ts", "c.ts", "d.ts", "e.ts"].map((filename) => ({ filename }));
    render(
      <FileTabs files={files}>
        <p>panel-a</p>
        <p>panel-b</p>
        <p>panel-c</p>
        <p>panel-d</p>
        <p>panel-e</p>
      </FileTabs>,
    );
    expect(screen.queryByRole("tablist")).not.toBeInTheDocument();
    expect(screen.getByText("panel-a")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Show files" }));
    fireEvent.click(screen.getByRole("button", { name: "e.ts" }));
    expect(screen.getByText("panel-e")).toBeVisible();
    expect(screen.getByText("panel-a")).not.toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Hide files" }));
    expect(screen.queryByRole("button", { name: "e.ts" })).not.toBeInTheDocument();
  });
});

describe("snippet bar", () => {
  it("shows visibility, expiration, version notes, and ZIP download", () => {
    render(
      <SnippetToolbar
        title="Helpers"
        slug="helpers"
        visibility="public_link"
        expiresAt="2026-12-16T21:00:00.000Z"
        now="2026-12-14T21:00:00.000Z"
        selectedVersion={2}
        versions={[
          {
            id: "v1",
            versionNumber: 1,
            createdAt: "2026-12-01T12:00:00.000Z",
            commitMessage: "first cut",
          },
          {
            id: "v2",
            versionNumber: 2,
            createdAt: "2026-12-02T15:30:00.000Z",
            commitMessage: null,
          },
        ]}
        files={[{ filename: "a.ts", content: "export {}" }]}
      />,
    );
    expect(screen.getByText("Public link")).toBeInTheDocument();
    expect(screen.getByText("Expires in 2d")).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "v1, Dec 1, 2026 12:00 UTC, first cut" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "v2, Dec 2, 2026 15:30 UTC" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Download ZIP" })).toBeInTheDocument();
  });
});

describe("dashboard states", () => {
  it("invites the reader to create a snippet when the list is empty", () => {
    render(<SnippetList snippets={[]} />);
    expect(screen.getByRole("heading", { name: "No snippets yet" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "New snippet" })).toHaveAttribute("href", "/snippets/new");
  });

  it("renders loading skeletons for the list and the code viewer", () => {
    render(
      <>
        <SnippetListSkeleton />
        <CodeViewerSkeleton />
      </>,
    );
    expect(screen.getByRole("status", { name: "Loading snippets" })).toBeInTheDocument();
    expect(screen.getByRole("status", { name: "Loading code" })).toBeInTheDocument();
  });
});

describe("password gate", () => {
  beforeEach(() => {
    unlockPublicSnippet.mockReset();
  });

  it("toggles password visibility without submitting", () => {
    render(<PasswordUnlock slug="secret" onUnlocked={vi.fn()} />);
    const input = screen.getByLabelText("Password");
    expect(input).toHaveAttribute("type", "password");
    fireEvent.click(screen.getByRole("button", { name: "Show password" }));
    expect(input).toHaveAttribute("type", "text");
    expect(unlockPublicSnippet).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Hide password" }));
    expect(input).toHaveAttribute("type", "password");
  });

  it("shows inline validation and skips unlock when Enter submits an empty password", () => {
    render(<PasswordUnlock slug="secret" onUnlocked={vi.fn()} />);
    fireEvent.keyDown(screen.getByLabelText("Password"), { key: "Enter" });
    expect(screen.getByRole("alert")).toHaveTextContent("Enter a password");
    expect(unlockPublicSnippet).not.toHaveBeenCalled();
  });

  it("shows the server error when unlock fails", async () => {
    unlockPublicSnippet.mockResolvedValue({
      ok: false,
      error: { code: "INVALID_PASSWORD", message: "Invalid password" },
    });
    render(<PasswordUnlock slug="secret" onUnlocked={vi.fn()} />);
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "wrong-password" } });
    fireEvent.submit(screen.getByRole("form", { name: "Unlock snippet" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Invalid password");
    expect(screen.queryByText(/file content/i)).not.toBeInTheDocument();
  });
});

describe("app header", () => {
  beforeEach(() => {
    push.mockReset();
    document.documentElement.classList.remove("dark");
    localStorage.clear();
  });

  it("keeps New snippet available and toggles the mobile menu", () => {
    render(
      <AppHeader
        userLabel="ada@example.com"
        teams={[{ name: "Core", slug: "core" }]}
      />,
    );
    expect(screen.getByRole("link", { name: "New snippet" })).toHaveAttribute("href", "/snippets/new");
    expect(screen.getByText("ada@example.com")).toBeInTheDocument();
    const mobile = screen.getByLabelText("Mobile");
    expect(mobile).toHaveAttribute("hidden");
    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
    expect(screen.getByRole("navigation", { name: "Mobile" })).toBe(mobile);
    expect(mobile).not.toHaveAttribute("hidden");
    fireEvent.click(screen.getByRole("button", { name: "Close menu" }));
    expect(mobile).toHaveAttribute("hidden");
  });

  it("switches the active team", () => {
    render(<AppHeader userLabel="ada@example.com" teams={[{ name: "Core", slug: "core" }]} />);
    fireEvent.change(screen.getByRole("combobox", { name: "Team" }), { target: { value: "core" } });
    expect(push).toHaveBeenCalledWith("/teams/core");
  });

  it("toggles the theme class and stores the choice", () => {
    render(<AppHeader userLabel="ada@example.com" teams={[]} />);
    fireEvent.click(screen.getByRole("button", { name: "Toggle theme" }));
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(localStorage.getItem("theme")).toBe("dark");
    fireEvent.click(screen.getByRole("button", { name: "Toggle theme" }));
    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(localStorage.getItem("theme")).toBe("light");
  });
});

describe("status screens", () => {
  it("sends a missing page back to the dashboard", () => {
    render(<NotFoundScreen />);
    expect(screen.getByRole("heading", { name: "Page not found" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to dashboard" })).toHaveAttribute("href", "/dashboard");
  });

  it("explains an expired link without listing files", () => {
    render(<ExpiredScreen />);
    expect(screen.getByRole("heading", { name: "This link has expired" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to dashboard" })).toHaveAttribute("href", "/dashboard");
    expect(screen.queryByRole("tablist")).not.toBeInTheDocument();
  });
});

describe("additional UX interactions and edge cases", () => {
  beforeEach(() => {
    getPublicSnippetMetadata.mockReset();
    unlockPublicSnippet.mockReset();
  });

  it("shows Copy failed when clipboard write rejects", async () => {
    Object.assign(navigator, {
      clipboard: { writeText: vi.fn().mockRejectedValue(new Error("denied")) },
    });
    render(<CopyButton content="const n = 1" />);
    fireEvent.click(screen.getByRole("button", { name: "Copy" }));
    await act(async () => {
      await Promise.resolve();
    });
    expect(screen.getByRole("button", { name: "Copy failed" })).toBeInTheDocument();
  });

  it("uses singular line label for a single-line file", () => {
    render(<FileHeader filename="one.ts" language="typescript" content="export const x = 1;" />);
    expect(screen.getByText("1 line")).toBeInTheDocument();
  });

  it("renders populated snippet rows with links and visibility pills", () => {
    render(
      <SnippetList
        snippets={[
          {
            slug: "auth-helper",
            title: "Auth helper",
            description: "JWT verification helper",
            visibility: "team",
          },
        ]}
      />,
    );
    expect(screen.getByRole("link", { name: /Auth helper/ })).toHaveAttribute("href", "/snippets/auth-helper");
    expect(screen.getByText("Team")).toBeInTheDocument();
  });

  it("formats hours, minutes, and no-expiration states on snippet toolbar", () => {
    const { rerender } = render(
      <SnippetToolbar
        title="Hourly"
        slug="hourly"
        visibility="private"
        expiresAt="2026-12-14T23:00:00.000Z"
        now="2026-12-14T21:00:00.000Z"
        selectedVersion={1}
        versions={[{ id: "v1", versionNumber: 1 }]}
        files={[{ filename: "a.ts", content: "a" }]}
      />,
    );
    expect(screen.getByText("Private")).toBeInTheDocument();
    expect(screen.getByText("Expires in 2h")).toBeInTheDocument();

    rerender(
      <SnippetToolbar
        title="None"
        slug="none"
        visibility="team"
        expiresAt={null}
        now="2026-12-14T21:00:00.000Z"
        selectedVersion={1}
        versions={[{ id: "v1", versionNumber: 1 }]}
        files={[{ filename: "a.ts", content: "a" }]}
      />,
    );
    expect(screen.getByText("Team")).toBeInTheDocument();
    expect(screen.getByText("No expiration")).toBeInTheDocument();
  });

  it("renders 410 expired screen on public share when metadata returns EXPIRED", async () => {
    getPublicSnippetMetadata.mockResolvedValue({
      ok: false,
      error: { code: "EXPIRED", message: "Snippet unavailable" },
    });
    render(<PublicSnippet slug="old-link" />);
    expect(await screen.findByRole("heading", { name: "This link has expired" })).toBeInTheDocument();
  });

  it("renders unlocked files with tabs and download controls on public share", async () => {
    getPublicSnippetMetadata.mockResolvedValue({
      ok: true,
      data: { title: "Shared", description: "Desc", protected: true, expired: false },
    });
    unlockPublicSnippet.mockResolvedValue({
      ok: true,
      data: {
        title: "Shared",
        description: "Desc",
        files: [
          { filename: "a.ts", language: "typescript", content: "const a = 1;" },
          { filename: "b.ts", language: "typescript", content: "const b = 2;" },
        ],
      },
    });
    render(<PublicSnippet slug="shared-link" />);
    const passwordInput = await screen.findByLabelText("Password");
    fireEvent.change(passwordInput, { target: { value: "correct-pass" } });
    fireEvent.submit(screen.getByRole("form", { name: "Unlock snippet" }));
    expect(await screen.findByRole("button", { name: "Download ZIP" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "a.ts" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "b.ts" })).toBeInTheDocument();
  });
});

describe("back button", () => {
  beforeEach(() => {
    push.mockReset();
    back.mockReset();
  });

  it("navigates back when browser history has a previous entry", () => {
    Object.defineProperty(window.history, "length", { value: 2, configurable: true });
    render(<BackButton fallbackHref="/dashboard" />);
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(back).toHaveBeenCalledTimes(1);
    expect(push).not.toHaveBeenCalled();
  });

  it("navigates to fallbackHref when there is no prior history entry", () => {
    Object.defineProperty(window.history, "length", { value: 1, configurable: true });
    render(<BackButton fallbackHref="/dashboard" />);
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(push).toHaveBeenCalledWith("/dashboard");
    expect(back).not.toHaveBeenCalled();
  });
});
