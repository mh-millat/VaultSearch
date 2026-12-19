"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Gauge, Search, Timer, CircleOff } from "lucide-react";
import { AuditTable } from "@/components/AuditTable";

interface AuditResponse {
  logs: Array<{
    id: string;
    userId: string;
    query: string;
    hitCount: number;
    latencyMs: number;
    createdAt: string;
  }>;
  pagination: { page: number; pageSize: number; total: number; totalPages: number };
  summary: {
    totalSearches: number;
    averageLatencyMs: number;
    p95LatencyMs: number;
    topQueries: Array<{ query: string; count: number }>;
    zeroHitQueries: number;
  };
}

export default function AuditPage() {
  const [data, setData] = useState<AuditResponse | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/audit-logs?page=1&pageSize=25")
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error?.message || "Failed to load audit logs");
        setData(result);
      })
      .catch((item: unknown) =>
        setError(item instanceof Error ? item.message : "Failed to load audit logs"),
      )
      .finally(() => setLoading(false));
  }, []);

  const denied = error.toLowerCase().includes("only admins");
  const cards = data
    ? [
        { label: "Total queries", value: data.summary.totalSearches, icon: Search },
        { label: "Average latency", value: `${data.summary.averageLatencyMs} ms`, icon: Timer },
        { label: "P95 latency", value: `${data.summary.p95LatencyMs} ms`, icon: Gauge },
        { label: "Zero-hit queries", value: data.summary.zeroHitQueries, icon: CircleOff },
      ]
    : [];

  return (
    <main className="min-h-[calc(100vh-120px)] bg-slate-50">
      <div className="mx-auto max-w-[1680px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <p className="text-sm font-semibold text-blue-600">Administration</p>
        <h1 className="mt-1 text-2xl font-bold text-slate-950 sm:text-3xl">Search audit logs</h1>

        {loading && (
          <div className="mt-5" aria-label="Loading audit telemetry">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[0, 1, 2, 3].map((item) => (
                <div key={item} className="h-28 animate-pulse rounded-xl border border-slate-200 bg-white" />
              ))}
            </div>
          </div>
        )}
        {denied && (
          <div className="mt-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
            <AlertTriangle className="mt-0.5 shrink-0" size={18} />
            <div>
              <strong>Access denied</strong>
              <p className="mt-1">This audit dashboard is available to Admin users only.</p>
            </div>
          </div>
        )}
        {error && !denied && (
          <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">{error}</div>
        )}

        {data && (
          <>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {cards.map((card) => {
                const Icon = card.icon;
                return (
                  <div key={card.label} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-slate-500">{card.label}</p>
                      <span className="grid size-8 place-items-center rounded-lg bg-blue-50 text-blue-600">
                        <Icon size={17} />
                      </span>
                    </div>
                    <p className="mt-3 text-2xl font-bold text-slate-950">{card.value}</p>
                  </div>
                );
              })}
            </div>

            <section className="mt-5 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-200 px-4 py-4">
                <h2 className="font-semibold text-slate-950">Recent searches</h2>
                <span className="text-xs text-slate-500">{data.pagination.total} total</span>
              </div>
              <AuditTable logs={data.logs} />
            </section>
          </>
        )}
      </div>
    </main>
  );
}
