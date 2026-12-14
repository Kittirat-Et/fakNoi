"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, MailPlus, Shield, Trash2, UserMinus, Users } from "lucide-react";
import { inviteTeamMember, revokeTeamInvitation } from "../../app/actions/invitations";
import { removeTeamMember, updateTeamMemberRole } from "../../app/actions/teams";
import type { TeamRole } from "../../types/database";

export interface TeamMemberRow {
  userId: string;
  role: TeamRole;
}

export interface TeamInvitationRow {
  id: string;
  email: string;
  role: "editor" | "viewer";
  expiresAt: string;
}

export function TeamManagement({
  teamId,
  teamSlug,
  currentUserId,
  isOwner,
  members,
  invitations,
}: {
  teamId: string;
  teamSlug: string;
  currentUserId: string;
  isOwner: boolean;
  members: TeamMemberRow[];
  invitations: TeamInvitationRow[];
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"editor" | "viewer">("editor");
  const [inviteLink, setInviteLink] = useState("");
  const [copiedLink, setCopiedLink] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  function handleInvite(event: React.FormEvent) {
    event.preventDefault();
    setFeedback(null);
    setInviteLink("");
    startTransition(async () => {
      const result = await inviteTeamMember({ teamId, email, role });
      if (result.ok) {
        const origin = typeof window !== "undefined" ? window.location.origin : "";
        setInviteLink(`${origin}/teams/invite?token=${result.data.inviteToken}`);
        setEmail("");
        setFeedback({ ok: true, text: `Invitation created for ${result.data.email}` });
        router.refresh();
      } else {
        setFeedback({ ok: false, text: result.error.message });
      }
    });
  }

  function handleRoleChange(userId: string, nextRole: TeamRole) {
    setFeedback(null);
    startTransition(async () => {
      const result = await updateTeamMemberRole(teamId, userId, nextRole);
      if (result.ok) {
        setFeedback({ ok: true, text: "Member role updated" });
        router.refresh();
      } else {
        setFeedback({ ok: false, text: result.error.message });
      }
    });
  }

  function handleRemoveMember(userId: string) {
    setFeedback(null);
    startTransition(async () => {
      const result = await removeTeamMember(teamId, userId);
      if (result.ok) {
        setFeedback({ ok: true, text: "Member removed" });
        router.refresh();
      } else {
        setFeedback({ ok: false, text: result.error.message });
      }
    });
  }

  function handleRevokeInvitation(invitationId: string) {
    setFeedback(null);
    startTransition(async () => {
      const result = await revokeTeamInvitation(invitationId);
      if (result.ok) {
        setFeedback({ ok: true, text: "Invitation revoked" });
        router.refresh();
      } else {
        setFeedback({ ok: false, text: result.error.message });
      }
    });
  }

  async function handleCopyInviteLink() {
    if (!inviteLink) return;
    try {
      await navigator.clipboard.writeText(inviteLink);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(false);
    }
  }

  return (
    <section aria-label={`Team management for ${teamSlug}`} className="mt-10 space-y-6">
      <div className="overflow-hidden rounded-lg border border-border bg-card">
        <div className="flex items-center justify-between border-b border-border bg-muted/40 px-4 py-3">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-foreground">
              Members ({members.length})
            </h2>
          </div>
        </div>

        <ul className="divide-y divide-border">
          {members.map((member) => {
            const isSelf = member.userId === currentUserId;
            return (
              <li
                key={member.userId}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
              >
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-foreground">
                    {member.userId.slice(0, 8)}…
                  </span>
                  {isSelf && (
                    <span className="rounded border border-border bg-background px-1.5 py-0.5 text-xs text-muted-foreground">
                      You
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {isOwner && !isSelf && member.role !== "owner" ? (
                    <>
                      <select
                        aria-label={`Role for ${member.userId}`}
                        value={member.role}
                        disabled={pending}
                        onChange={(event) =>
                          handleRoleChange(member.userId, event.target.value as TeamRole)
                        }
                        className="h-8 rounded-md border border-border bg-background px-2 text-xs text-foreground"
                      >
                        <option value="editor">Editor</option>
                        <option value="viewer">Viewer</option>
                      </select>
                      <button
                        type="button"
                        aria-label="Remove member"
                        disabled={pending}
                        onClick={() => handleRemoveMember(member.userId)}
                        className="inline-flex h-8 items-center gap-1 rounded-md border border-border bg-background px-2.5 text-xs text-destructive transition-colors hover:bg-destructive/10"
                      >
                        <UserMinus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    </>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-2.5 py-0.5 text-xs capitalize text-muted-foreground">
                      <Shield className="h-3 w-3" aria-hidden="true" />
                      <span>{member.role}</span>
                    </span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      {isOwner && (
        <div className="overflow-hidden rounded-lg border border-border bg-card">
          <div className="flex items-center gap-2 border-b border-border bg-muted/40 px-4 py-3">
            <MailPlus className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-foreground">Invite member</h2>
          </div>

          <div className="space-y-4 p-4">
            <form onSubmit={handleInvite} className="grid gap-3 sm:grid-cols-[1fr_140px_auto] sm:items-end">
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-foreground">Email</span>
                <input
                  type="email"
                  required
                  placeholder="teammate@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-foreground">Role</span>
                <select
                  value={role}
                  onChange={(event) => setRole(event.target.value as "editor" | "viewer")}
                  className="h-9 w-full rounded-md border border-input bg-background px-2.5 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <option value="editor">Editor</option>
                  <option value="viewer">Viewer</option>
                </select>
              </label>

              <button
                type="submit"
                disabled={pending}
                className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {pending ? "Sending..." : "Send invite"}
              </button>
            </form>

            {inviteLink && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border bg-background px-3 py-2">
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-foreground">
                    Shareable invite link
                  </p>
                  <p className="truncate font-mono text-xs text-muted-foreground">
                    {inviteLink}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopyInviteLink}
                  className="inline-flex h-7 items-center gap-1 rounded-md border border-border bg-card px-2.5 text-xs font-medium text-foreground hover:bg-muted"
                >
                  {copiedLink ? (
                    <Check className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                  )}
                  <span>{copiedLink ? "Copied!" : "Copy link"}</span>
                </button>
              </div>
            )}

            {feedback && (
              <p
                role="status"
                className={`text-xs ${feedback.ok ? "text-foreground" : "text-destructive"}`}
              >
                {feedback.text}
              </p>
            )}

            {invitations.length > 0 && (
              <div className="border-t border-border pt-4">
                <h3 className="mb-2 text-xs font-medium text-muted-foreground">
                  Pending invitations
                </h3>
                <ul className="divide-y divide-border rounded-md border border-border">
                  {invitations.map((inv) => (
                    <li
                      key={inv.id}
                      className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-foreground">{inv.email}</span>
                        <span className="rounded border border-border bg-background px-1.5 py-0.5 capitalize text-muted-foreground">
                          {inv.role}
                        </span>
                      </div>
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() => handleRevokeInvitation(inv.id)}
                        className="inline-flex h-7 items-center gap-1 rounded border border-border bg-background px-2 text-xs text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                        <span>Revoke</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
