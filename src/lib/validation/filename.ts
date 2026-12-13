import { z } from "zod";

export function normalizeFilename(filename: string): string {
  return filename.replace(/\\/g, "/").replace(/\/+/g, "/");
}

export const filenameSchema = z
  .string()
  .trim()
  .min(1)
  .max(255)
  .refine((value) => !value.includes("//"), "Duplicate path separators are not allowed")
  .refine((value) => !value.includes("\u0000"), "Filename contains a null byte")
  .transform(normalizeFilename)
  .refine((value) => !value.startsWith("/"), "Absolute paths are not allowed")
  .refine((value) => !value.split("/").includes(".."), "Parent traversal is not allowed")
  .refine(
    (value) => /^[^<>:"|?*\x00-\x1F]+$/.test(value),
    "Filename contains invalid characters",
  );
