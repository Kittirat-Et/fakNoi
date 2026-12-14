import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { DeleteSnippetButton } from "../../src/components/snippets/delete-snippet-button";
import { SnippetToolbar } from "../../src/components/snippets/snippet-toolbar";
import { SnippetEditor } from "../../src/components/snippets/snippet-editor";
import { TeamManagement } from "../../src/components/teams/team-management";
import { PendingInvitations } from "../../src/components/teams/pending-invitations";

const {
  push,
  refresh,
  deleteSnippet,
  createSnippet,
  inviteTeamMember,
  updateTeamMemberRole,
  removeTeamMember,
  revokeTeamInvitation,
  acceptInvitationById,
} = vi.hoisted(() => ({
  push: vi.fn(),
  refresh: vi.fn(),
  deleteSnippet: vi.fn(),
  createSnippet: vi.fn(),
  inviteTeamMember: vi.fn(),
  updateTeamMemberRole: vi.fn(),
  removeTeamMember: vi.fn(),
  revokeTeamInvitation: vi.fn(),
  acceptInvitationById: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, refresh }),
}));

vi.mock("../../src/app/actions/snippets", () => ({
  deleteSnippet,
  createSnippet,
}));

vi.mock("../../src/app/actions/invitations", () => ({
  inviteTeamMember,
  revokeTeamInvitation,
  acceptInvitationById,
}));

vi.mock("../../src/app/actions/teams", () => ({
  updateTeamMemberRole,
  removeTeamMember,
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

describe("easy team snippet editor", () => {
  it("shows a team dropdown instead of a raw UUID field when teams exist", () => {
    render(
      <SnippetEditor
        teams={[
          { id: "team-1", name: "Core", slug: "core" },
          { id: "team-2", name: "Design", slug: "design" },
        ]}
      />,
    );

    fireEvent.change(screen.getByLabelText("Visibility"), { target: { value: "team" } });
    const teamSelect = screen.getByRole("combobox", { name: "Team" });
    expect(teamSelect).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Core" })).toHaveValue("team-1");
    expect(screen.getByRole("option", { name: "Design" })).toHaveValue("team-2");
    expect(screen.queryByLabelText("Team ID")).not.toBeInTheDocument();
  });

  it("links to create a team when no editable teams are available", () => {
    render(<SnippetEditor teams={[]} />);
    fireEvent.change(screen.getByLabelText("Visibility"), { target: { value: "team" } });
    expect(screen.getByRole("link", { name: "Create a team" })).toHaveAttribute("href", "/teams/new");
  });

  it("preselects team visibility and team when initialTeamSlug is provided", () => {
    render(
      <SnippetEditor
        teams={[{ id: "team-1", name: "Core", slug: "core" }]}
        initialTeamSlug="core"
      />,
    );
    expect(screen.getByLabelText("Visibility")).toHaveValue("team");
    expect(screen.getByRole("combobox", { name: "Team" })).toHaveValue("team-1");
  });
});

describe("team management and invitations", () => {
  beforeEach(() => {
    inviteTeamMember.mockReset();
    updateTeamMemberRole.mockReset();
    removeTeamMember.mockReset();
    revokeTeamInvitation.mockReset();
    acceptInvitationById.mockReset();
    refresh.mockReset();
  });

  it("lets an owner invite a member and surfaces a copyable invite link", async () => {
    inviteTeamMember.mockResolvedValue({
      ok: true,
      data: {
        id: "inv-1",
        teamId: "team-1",
        email: "dev@example.com",
        role: "editor",
        tokenHash: "hash",
        inviteToken: "plain-token-123",
        invitedBy: "u1",
        expiresAt: "2026-12-21T00:00:00.000Z",
        acceptedAt: null,
        createdAt: "2026-12-14T00:00:00.000Z",
      },
    });

    render(
      <TeamManagement
        teamId="team-1"
        teamSlug="core"
        currentUserId="u1"
        isOwner={true}
        members={[{ userId: "u1", role: "owner" }]}
        invitations={[]}
      />,
    );

    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "dev@example.com" } });
    fireEvent.change(screen.getByLabelText("Role"), { target: { value: "editor" } });
    fireEvent.click(screen.getByRole("button", { name: "Send invite" }));

    expect(await screen.findByText(/\/teams\/invite\?token=plain-token-123/)).toBeInTheDocument();
  });

  it("hides owner management controls from non-owner members", () => {
    render(
      <TeamManagement
        teamId="team-1"
        teamSlug="core"
        currentUserId="u2"
        isOwner={false}
        members={[
          { userId: "u1", role: "owner" },
          { userId: "u2", role: "viewer" },
        ]}
        invitations={[]}
      />,
    );
    expect(screen.queryByRole("button", { name: "Send invite" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Remove member" })).not.toBeInTheDocument();
  });

  it("accepts a pending invitation from the dashboard banner", async () => {
    acceptInvitationById.mockResolvedValue({ ok: true, data: { teamSlug: "core" } });
    render(
      <PendingInvitations
        invitations={[
          { id: "inv-1", role: "editor", expiresAt: "2026-12-21T00:00:00.000Z" },
        ]}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Accept" }));
    await waitFor(() => {
      expect(acceptInvitationById).toHaveBeenCalledWith("inv-1");
      expect(refresh).toHaveBeenCalled();
    });
  });
});
