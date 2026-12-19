import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { errorJson, zodError } from "@/lib/api";
import { roleSwitchSchema } from "@/lib/validators";
import { createSessionCookie } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorJson(400, "INVALID_JSON", "Request body must be valid JSON");
  }

  const parsed = roleSwitchSchema.safeParse(body);
  if (!parsed.success) return zodError(parsed.error);

  const workspace = await prisma.workspace.findUnique({
    where: { slug: "acme-corp" },
  });
  if (!workspace) {
    return errorJson(404, "WORKSPACE_NOT_FOUND", "Demo workspace was not found");
  }

  const user = await prisma.user.findFirst({
    where: { workspaceId: workspace.id, role: parsed.data.role },
  });
  if (!user) {
    return errorJson(404, "DEMO_USER_NOT_FOUND", "No demo user exists for this role");
  }

  const response = NextResponse.json({
    session: {
      role: user.role,
      userId: user.id,
      workspaceId: workspace.id,
      workspaceSlug: workspace.slug,
      name: user.name,
      department: user.department,
    },
  });
  response.headers.set(
    "Set-Cookie",
    createSessionCookie({
      role: user.role,
      userId: user.id,
      workspaceId: workspace.id,
    }),
  );
  return response;
}
