import { z } from "zod";
import { filenameSchema, normalizeFilename } from "./filename";

export const visibilitySchema = z.enum(["private", "team", "public_link"]);

const snippetFileSchema = z.object({
  filename: filenameSchema,
  content: z.string().max(1_048_576),
});

const filesSchema = z
  .array(snippetFileSchema)
  .min(1)
  .max(200)
  .superRefine((files, context) => {
    const names = files.map((file) => normalizeFilename(file.filename));
    if (new Set(names).size !== names.length) {
      context.addIssue({
        code: "custom",
        message: "Duplicate normalized filenames are not allowed",
      });
    }
  });

export const createSnippetSchema = z
  .object({
    title: z.string().trim().min(1).max(120),
    description: z.string().trim().max(1000).optional(),
    teamId: z.string().uuid().nullable(),
    visibility: visibilitySchema,
    password: z.string().min(8).max(128).optional(),
    expiresAt: z.string().datetime({ offset: true }).nullable().optional(),
    commitMessage: z.string().trim().max(500).optional(),
    files: filesSchema,
  })
  .superRefine((value, context) => {
    if (value.visibility === "team" && value.teamId === null) {
      context.addIssue({
        code: "custom",
        path: ["teamId"],
        message: "teamId is required for team visibility",
      });
    }
    if (value.expiresAt) {
      const expiration = new Date(value.expiresAt);
      if (Number.isNaN(expiration.getTime()) || expiration.getTime() <= Date.now()) {
        context.addIssue({
          code: "custom",
          path: ["expiresAt"],
          message: "Expiration must be in the future",
        });
      }
    }
  });

export const createVersionSchema = z.object({
  snippetId: z.string().uuid(),
  commitMessage: z.string().trim().max(500).optional(),
  files: filesSchema,
});

export const passwordUnlockSchema = z.object({
  slug: z.string().trim().min(1).max(32),
  password: z.string().min(1).max(128),
});

export const deleteSnippetSchema = z.object({
  snippetId: z.string().uuid(),
});
