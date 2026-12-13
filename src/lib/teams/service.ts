import type { TeamRole } from "../../types/database";

export function canManageTeam(role: TeamRole | null): boolean {
  return role === "owner";
}
