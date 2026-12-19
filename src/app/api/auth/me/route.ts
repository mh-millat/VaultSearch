import { NextRequest, NextResponse } from "next/server";
import { isErrorResponse, requireSession } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const auth = await requireSession(request);
  if (isErrorResponse(auth)) return auth;

  const workspace = await import("@/lib/prisma").then(({ prisma }) =>
    prisma.workspace.findUnique({ where: { id: auth.session.workspaceId } }),
  );

  return NextResponse.json({
    user: {
      id: auth.user!.id,
      name: auth.user!.name,
      email: auth.user!.email,
      role: auth.user!.role,
      department: auth.user!.department,
    },
    workspace: workspace
      ? { id: workspace.id, slug: workspace.slug, name: workspace.name }
      : null,
  });
}
