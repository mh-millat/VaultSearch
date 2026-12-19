import { z } from "zod";

export const roleSchema = z.enum(["ADMIN", "MANAGER", "VIEWER"]);
export const visibilitySchema = z.enum(["PUBLIC", "DEPT", "RESTRICTED"]);

export const searchRequestSchema = z.object({
  query: z.string().trim().min(1).max(200),
  workspaceSlug: z.string().trim().min(1).max(100).default("acme-corp"),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const documentUploadSchema = z.object({
  title: z.string().trim().min(1).max(200),
  fileName: z.string().trim().min(1).max(255),
  mimeType: z.enum([
    "application/pdf",
    "text/plain",
    "text/markdown",
  ]),
  visibility: visibilitySchema,
  department: z.string().trim().max(100).optional(),
  allowedRoles: z.array(roleSchema).max(3).default([]),
  allowedUserIds: z.array(z.string().regex(/^[a-f\d]{24}$/i)).default([]),
});

export const roleSwitchSchema = z.object({
  role: roleSchema,
});
