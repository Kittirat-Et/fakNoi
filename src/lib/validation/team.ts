import { z } from "zod";

export const teamRoleSchema = z.enum(["owner", "editor", "viewer"]);

export const teamInviteSchema = z.object({
  teamId: z.string().uuid(),
  email: z.string().email().max(320),
  role: teamRoleSchema.refine((role) => role !== "owner"),
});
