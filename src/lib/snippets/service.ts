export type MutationRole = "owner" | "editor" | "viewer" | null;

export function assertSnippetMutationAllowed(role: MutationRole): boolean {
  return role === "owner" || role === "editor";
}

export function nextVersionNumber(versionNumbers: number[]): number {
  if (versionNumbers.length === 0) return 1;
  return Math.max(...versionNumbers) + 1;
}

export function assertImmutableVersionMutation(
  operation: "insert" | "update" | "delete",
): true {
  if (operation !== "insert") {
    throw new Error("Existing snippet versions and files are immutable");
  }
  return true;
}
