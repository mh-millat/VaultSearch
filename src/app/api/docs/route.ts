import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { buildDocumentAclFilter } from "@/lib/acl";
import { isErrorResponse, requireSession, zodError } from "@/lib/api";
import { z } from "zod";

export const dynamic = "force-dynamic";

const querySchema = z.object({
  visibility: z.enum(["PUBLIC", "DEPT", "RESTRICTED"]).optional(),
});

export async function GET(request: NextRequest) {
  const auth = await requireSession(request);
  if (isErrorResponse(auth)) return auth;

  const parsed = querySchema.safeParse({
    visibility: request.nextUrl.searchParams.get("visibility") || undefined,
  });
  if (!parsed.success) return zodError(parsed.error);

  const aclFilter = buildDocumentAclFilter({
    role: auth.user!.role,
    department: auth.user!.department,
    userId: auth.user!.id,
  });
  const documents = await prisma.document.findMany({
    where: {
      workspaceId: auth.session.workspaceId,
      ...aclFilter,
      ...(parsed.data.visibility
        ? { visibility: parsed.data.visibility }
        : {}),
    },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json({
    documents: documents.map((document) => ({
      id: document.id,
      title: document.title,
      fileName: document.fileName,
      mimeType: document.mimeType,
      visibility: document.visibility,
      department: document.department,
      createdAt: document.createdAt,
      updatedAt: document.updatedAt,
    })),
  });
}
