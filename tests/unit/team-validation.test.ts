import { describe, expect, it } from "vitest";
import { teamInviteSchema } from "../../src/lib/validation/team";
import { canManageTeam } from "../../src/lib/teams/service";

describe("team validation", () => {
  it("accepts editor and viewer invitations", () => {
    expect(teamInviteSchema.safeParse({
      teamId: "00000000-0000-4000-8000-000000000001",
      email: "member@example.com",
      role: "editor",
    }).success).toBe(true);

    expect(teamInviteSchema.safeParse({
      teamId: "00000000-0000-4000-8000-000000000001",
      email: "member@example.com",
      role: "viewer",
    }).success).toBe(true);
  });

  describe("team role authorization", () => {
    it("allows owners to manage membership", () => {
      expect(canManageTeam("owner")).toBe(true);
    });

    it("blocks editors and viewers from membership management", () => {
      expect(canManageTeam("editor")).toBe(false);
      expect(canManageTeam("viewer")).toBe(false);
    });
  });

  it("rejects owner invitations", () => {
    expect(teamInviteSchema.safeParse({
      teamId: "00000000-0000-4000-8000-000000000001",
      email: "member@example.com",
      role: "owner",
    }).success).toBe(false);
  });

  it("rejects invalid email and team UUID", () => {
    expect(teamInviteSchema.safeParse({
      teamId: "not-a-uuid",
      email: "invalid",
      role: "viewer",
    }).success).toBe(false);
  });
});
