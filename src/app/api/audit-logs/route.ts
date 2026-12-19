import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { errorJson, isErrorResponse, requireSession, zodError } from "@/lib/api";

export const dynamic = "force-dynamic";

const auditQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(25),
});

export async function GET(request: NextRequest) {
  const auth = await requireSession(request);
  if (isErrorResponse(auth)) return auth;
  if (auth.user!.role !== "ADMIN") {
    return errorJson(403, "FORBIDDEN", "Only admins can view audit logs");
  }

  const parsed = auditQuerySchema.safeParse({
    page: request.nextUrl.searchParams.get("page") || "1",
    pageSize: request.nextUrl.searchParams.get("pageSize") || "25",
  });
  if (!parsed.success) return zodError(parsed.error);

  const [logs, total, allLogs] = await Promise.all([
    prisma.searchAuditLog.findMany({
      where: { workspaceId: auth.session.workspaceId },
      orderBy: { createdAt: "desc" },
      skip: (parsed.data.page - 1) * parsed.data.pageSize,
      take: parsed.data.pageSize,
    }),
    prisma.searchAuditLog.count({
      where: { workspaceId: auth.session.workspaceId },
    }),
    prisma.searchAuditLog.findMany({
      where: { workspaceId: auth.session.workspaceId },
      select: { query: true, hitCount: true, latencyMs: true },
    }),
  ]);

  const latencies = allLogs
    .map((log) => log.latencyMs)
    .sort((a, b) => a - b);
  const averageLatency =
    latencies.length === 0
      ? 0
      : Math.round(
          latencies.reduce((total, latency) => total + latency, 0) /
            latencies.length,
        );
  const p95Index =
    latencies.length === 0
      ? 0
      : Math.ceil(latencies.length * 0.95) - 1;
  const p95Latency = latencies[p95Index] ?? 0;

  const queryCounts = new Map<string, number>();
  let zeroHitQueries = 0;
  for (const log of allLogs) {
    const normalized = log.query.trim();
    queryCounts.set(normalized, (queryCounts.get(normalized) ?? 0) + 1);
    if (log.hitCount === 0) zeroHitQueries += 1;
  }
  const topQueries = [...queryCounts.entries()]
    .map(([query, count]) => ({ query, count }))
    .sort((a, b) => b.count - a.count || a.query.localeCompare(b.query))
    .slice(0, 10);

  return NextResponse.json({
    logs: logs.map((log) => ({
      id: log.id,
      userId: log.userId,
      query: log.query,
      hitCount: log.hitCount,
      latencyMs: log.latencyMs,
      createdAt: log.createdAt,
    })),
    pagination: {
      page: parsed.data.page,
      pageSize: parsed.data.pageSize,
      total,
      totalPages: Math.ceil(total / parsed.data.pageSize),
    },
    summary: {
      totalSearches: allLogs.length,
      averageLatencyMs: averageLatency,
      p95LatencyMs: p95Latency,
      topQueries,
      zeroHitQueries,
    },
  });
}
