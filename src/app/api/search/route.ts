import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { buildChunkAclFilter, buildDocumentAclFilter } from "@/lib/acl";
import { rankChunks, safeSnippet } from "@/lib/search";
import { checkRateLimit } from "@/lib/rate-limit";
import { errorJson, isErrorResponse, requireSession, zodError } from "@/lib/api";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const searchSchema = z.object({
  q: z.string().trim().min(1).max(200),
  visibility: z.enum(["PUBLIC", "DEPT", "RESTRICTED"]).optional(),
  format: z.enum(["pdf", "markdown", "text"]).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export async function GET(request: NextRequest) {
  const auth = await requireSession(request);
  if (isErrorResponse(auth)) return auth;

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown";
  const rate = checkRateLimit(`search:${auth.user!.id}:${ip}`);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error: {
          code: "RATE_LIMITED",
          message: "Too many search requests. Please wait before trying again.",
        },
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(Math.ceil((rate.resetAt - Date.now()) / 1000)),
          "X-RateLimit-Remaining": "0",
        },
      },
    );
  }

  const parsed = searchSchema.safeParse({
    q: request.nextUrl.searchParams.get("q") || undefined,
    visibility: request.nextUrl.searchParams.get("visibility") || undefined,
    format: request.nextUrl.searchParams.get("format") || undefined,
    limit: request.nextUrl.searchParams.get("limit") || "20",
  });
  if (!parsed.success) return zodError(parsed.error);

  const started = performance.now();
  const identity = {
    role: auth.user!.role,
    department: auth.user!.department,
    userId: auth.user!.id,
  };
  const chunkAcl = buildChunkAclFilter(auth.session.workspaceId, identity);
  const chunks = await prisma.docChunk.findMany({
    where: {
      ...chunkAcl,
      ...(parsed.data.visibility
        ? { aclTags: { hasSome: [parsed.data.visibility] } }
        : {}),
    },
  });

  const ranked = rankChunks(chunks, parsed.data.q).slice(0, parsed.data.limit);
  const documentIds = [...new Set(ranked.map((chunk) => chunk.documentId))];
  const documentAcl = buildDocumentAclFilter(identity);
  const formatMimeTypes = parsed.data.format
    ? parsed.data.format === "pdf"
      ? ["application/pdf"]
      : parsed.data.format === "markdown"
        ? ["text/markdown"]
        : ["text/plain"]
    : undefined;
  const documents = documentIds.length
    ? await prisma.document.findMany({
        where: {
          workspaceId: auth.session.workspaceId,
          id: { in: documentIds },
          ...documentAcl,
          ...(formatMimeTypes ? { mimeType: { in: formatMimeTypes } } : {}),
        },
      })
    : [];
  const documentById = new Map(documents.map((document) => [document.id, document]));

  const results = ranked
    .map((chunk) => {
      const document = documentById.get(chunk.documentId);
      if (!document) return null;
      return {
        documentId: document.id,
        title: document.title,
        fileName: document.fileName,
        mimeType: document.mimeType,
        visibility: document.visibility,
        department: document.department,
        chunkIndex: chunk.chunkIndex,
        score: chunk.score,
        snippet: safeSnippet(chunk.content, parsed.data.q),
      };
    })
    .filter((result): result is NonNullable<typeof result> => result !== null);

  const hitCount = new Set(results.map((result) => result.documentId)).size;
  const latencyMs = Math.max(1, Math.round(performance.now() - started));
  await prisma.searchAuditLog.create({
    data: {
      workspaceId: auth.session.workspaceId,
      userId: auth.user!.id,
      query: parsed.data.q,
      hitCount,
      latencyMs,
    },
  });

  const response = NextResponse.json({
    query: parsed.data.q,
    visibility: parsed.data.visibility ?? null,
    hitCount,
    resultCount: results.length,
    latencyMs,
    results,
  });
  response.headers.set("X-RateLimit-Remaining", String(rate.remaining));
  return response;
}
