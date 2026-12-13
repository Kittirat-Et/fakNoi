export type Visibility = "private" | "team" | "public_link";
export type TeamRole = "owner" | "editor" | "viewer";

export interface Team {
  id: string;
  name: string;
  slug: string;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
}

export interface TeamMember {
  teamId: string;
  userId: string;
  role: TeamRole;
  createdAt: string;
  updatedAt: string;
}

export interface TeamInvitation {
  id: string;
  teamId: string;
  email: string;
  role: "editor" | "viewer";
  tokenHash: string;
  invitedBy: string;
  expiresAt: string;
  acceptedAt: string | null;
  createdAt: string;
}

export interface Snippet {
  id: string;
  slug: string;
  ownerId: string;
  teamId: string | null;
  title: string;
  description: string | null;
  visibility: Visibility;
  passwordHash: string | null;
  expiresAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SnippetVersion {
  id: string;
  snippetId: string;
  versionNumber: number;
  commitMessage: string | null;
  createdBy: string;
  createdAt: string;
}

export interface SnippetFile {
  id: string;
  versionId: string;
  filename: string;
  language: string;
  content: string;
  createdAt: string;
}
