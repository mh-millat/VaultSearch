import type { Prisma } from "@prisma/client";

export type DemoRole = "ADMIN" | "MANAGER" | "VIEWER";

export interface AccessIdentity {
  role: DemoRole;
  department: string;
  userId: string;
}

export function buildDocumentAclFilter(
  identity: AccessIdentity,
): Prisma.DocumentWhereInput {
  const department = identity.department.trim();
  const explicitAccess =
    identity.role === "VIEWER"
      ? []
      : [
          { allowedRoles: { has: identity.role } },
          { allowedUserIds: { has: identity.userId } },
        ];

  return {
    OR: [
      { visibility: "PUBLIC" as const },
      ...(identity.role === "ADMIN" || identity.role === "MANAGER"
        ? [{
            visibility: "DEPT" as const,
            department,
          }]
        : []),
      ...(identity.role === "ADMIN"
        ? [{ visibility: "RESTRICTED" as const }]
        : []),
      ...explicitAccess,
    ],
  };
}

export function buildChunkAclFilter(
  workspaceId: string,
  identity: AccessIdentity,
): Prisma.DocChunkWhereInput {
  const department = identity.department.trim();
  const aclTags = ["PUBLIC"];

  if (identity.role === "ADMIN") aclTags.push("RESTRICTED");
  if (identity.role === "MANAGER" || identity.role === "ADMIN") {
    aclTags.push("DEPT", department);
  }
  aclTags.push(`ROLE:${identity.role}`, `USER:${identity.userId}`);

  return {
    workspaceId,
    aclTags: { hasSome: aclTags },
  };
}
