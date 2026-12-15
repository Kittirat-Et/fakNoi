import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { DeleteSnippetButton } from "../../src/components/snippets/delete-snippet-button";
import { SnippetToolbar } from "../../src/components/snippets/snippet-toolbar";
import { SnippetEditor } from "../../src/components/snippets/snippet-editor";

const {
  push,
  refresh,
  deleteSnippet,
  createSnippet,
} = vi.hoisted(() => ({
  push: vi.fn(),
  refresh: vi.fn(),
  deleteSnippet: vi.fn(),
  createSnippet: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, refresh }),
}));

vi.mock("../../src/app/actions/snippets", () => ({
  deleteSnippet,
  createSnippet,
}));

describe("delete snippet flow", () => {
  beforeEach(() => {
    push.mockReset();
    refresh.mockReset();
    deleteSnippet.mockReset();
  });

  it("requires confirmation before deleting and redirects on success", async () => {
    deleteSnippet.mockResolvedValue({ ok: true, data: { id: "s1", slug: "helpers" } });
    render(<DeleteSnippetButton snippetId="s1" redirectTo="/dashboard" />);

    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(deleteSnippet).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("button", { name: "Confirm delete" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirm delete" }));

    await waitFor(() => {
      expect(deleteSnippet).toHaveBeenCalledWith({ snippetId: "s1" });
      expect(push).toHaveBeenCalledWith("/dashboard");
      expect(refresh).toHaveBeenCalled();
    });
  });

  it("shows an error alert when deletion fails", async () => {
    deleteSnippet.mockResolvedValue({
      ok: false,
      error: { code: "FORBIDDEN", message: "Permission denied" },
    });
    render(<DeleteSnippetButton snippetId="s1" />);

    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirm delete" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Permission denied");
    expect(push).not.toHaveBeenCalled();
  });

  it("shows Delete in SnippetToolbar only when canDelete is true", () => {
    const { rerender } = render(
      <SnippetToolbar
        title="Helpers"
        slug="helpers"
        snippetId="s1"
        canDelete={false}
        visibility="private"
        expiresAt={null}
        selectedVersion={1}
        versions={[{ id: "v1", versionNumber: 1 }]}
        files={[{ filename: "a.ts", content: "x" }]}
      />,
    );
    expect(screen.queryByRole("button", { name: "Delete" })).not.toBeInTheDocument();

    rerender(
      <SnippetToolbar
        title="Helpers"
        slug="helpers"
        snippetId="s1"
        canDelete={true}
        visibility="private"
        expiresAt={null}
        selectedVersion={1}
        versions={[{ id: "v1", versionNumber: 1 }]}
        files={[{ filename: "a.ts", content: "x" }]}
      />,
    );
    expect(screen.getByRole("button", { name: "Delete" })).toBeInTheDocument();
  });
});

describe("public code editor", () => {
  it("has no visibility, team, or password controls", () => {
    render(
      <SnippetEditor />,
    );
    expect(screen.queryByLabelText("Visibility")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Team")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Password")).not.toBeInTheDocument();
  });
});

