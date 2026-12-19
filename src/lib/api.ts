import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { parseSessionCookie, type DemoSession } from "@/lib/session";

export function errorJson(
  status: number,
  code: string,
  message: string,
  details?: unknown,
) {
  return NextResponse.json(
    { error: { code, message, ...(details ? { details } : {}) } },
    { status },
  );
}

export function zodError(error: z.ZodError) {
  return errorJson(400, "VALIDATION_ERROR", "Invalid request", error.flatten());
}

export async function requireSession(
  request: NextRequest,
): Promise<
  | { session: DemoSession; user: Awaited<ReturnType<typeof prisma.user.findUnique>> }
  | NextResponse
> {
  const session = parseSessionCookie(request.headers.get("cookie"));
  if (!session) {
    return errorJson(401, "UNAUTHENTICATED", "A valid demo session is required");
  }

  const user = await prisma.user.findFirst({
    where: {
      id: session.userId,
      workspaceId: session.workspaceId,
      role: session.role,
    },
  });
  if (!user) {
    return errorJson(401, "UNAUTHENTICATED", "The demo session is no longer valid");
  }

  return { session, user };
}

export function isErrorResponse(
  value: unknown,
): value is NextResponse {
  return value instanceof NextResponse;
}
