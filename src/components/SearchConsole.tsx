"use client";

import { useEffect, useState } from "react";
import { AlertCircle, Search, ShieldCheck } from "lucide-react";

interface SessionInfo {
  user: { role: string; department: string; name: string };
  workspace: { name: string; slug: string } | null;
}

interface SearchResult {
  documentId: string;
  title: string;
  fileName: string;
  mimeType: string;
  visibility: "PUBLIC" | "DEPT" | "RESTRICTED";
  department: string | null;
  chunkIndex: number;
  score: number;
  snippet: string;
}

interface SearchResponse {
  query: string;
  hitCount: number;
  resultCount: number;
  latencyMs: number;
  results: SearchResult[];
  error?: { message: string };
}

const visibilityStyles = {
  PUBLIC: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  DEPT: "bg-amber-50 text-amber-700 ring-amber-200",
  RESTRICTED: "bg-red-50 text-red-700 ring-red-200",
};

const resultAccentStyles = {
  PUBLIC: "border-l-4 border-l-emerald-500",
  DEPT: "border-l-4 border-l-amber-500",
  RESTRICTED: "border-l-4 border-l-rose-500",
};

export function SearchConsole() {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [visibility, setVisibility] = useState("");
  const [format, setFormat] = useState("");
  const [session, setSession] = useState<SessionInfo | null>(null);
  const [response, setResponse] = useState<SearchResponse | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me", { cache: "no-store" })
      .then((item) => (item.ok ? item.json() : null))
      .then(setSession)
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(query.trim()), 350);
    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    if (!debouncedQuery) {
      return;
    }

    const controller = new AbortController();
    const params = new URLSearchParams({ q: debouncedQuery, limit: "20" });
    if (visibility) params.set("visibility", visibility);
    if (format) params.set("format", format);

    fetch(`/api/search?${params}`, { signal: controller.signal })
      .then(async (item) => {
        const data = await item.json();
        if (!item.ok) throw new Error(data.error?.message || "Search failed");
        setResponse(data);
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setResponse({
          query: debouncedQuery,
          hitCount: 0,
          resultCount: 0,
          latencyMs: 0,
          results: [],
          error: {
            message: error instanceof Error ? error.message : "Search failed",
          },
        });
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [debouncedQuery, visibility, format]);

  return (
    <main className="min-h-[calc(100vh-120px)]">
      <div className="mx-auto max-w-[1680px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="mb-6">
          <p className="text-sm font-semibold text-blue-600">VaultSearch</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            Search Console
          </h1>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <section className="min-w-0 lg:col-span-8 xl:col-span-9">
            <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-lg sm:p-4">
              <div className="flex flex-wrap gap-3">
                <label className="relative min-w-0 flex-[1_1_280px] lg:flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={19} />
                  <input
                    value={query}
                    onChange={(event) => {
                      setQuery(event.target.value);
                      if (!event.target.value.trim()) {
                        setResponse(null);
                        setLoading(false);
                      } else {
                        setLoading(true);
                      }
                    }}
                    placeholder="Search salary policy, security, handbook..."
                    className="h-12 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-900 outline-none ring-blue-500 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2"
                  />
                </label>
                <select
                  value={visibility}
                  onChange={(event) => {
                    setVisibility(event.target.value);
                    if (debouncedQuery) setLoading(true);
                  }}
                  className="h-12 min-w-0 flex-1 rounded-lg border border-slate-200/80 bg-white/90 px-3 text-sm text-slate-700 outline-none focus:border-blue-500 sm:flex-none"
                  aria-label="Visibility filter"
                >
                  <option value="">All visibility</option>
                  <option value="PUBLIC">Public</option>
                  <option value="DEPT">Department</option>
                  <option value="RESTRICTED">Restricted</option>
                </select>
                <select
                  value={format}
                  onChange={(event) => {
                    setFormat(event.target.value);
                    if (debouncedQuery) setLoading(true);
                  }}
                  className="h-12 min-w-0 flex-1 rounded-lg border border-slate-200/80 bg-white/90 px-3 text-sm text-slate-700 outline-none focus:border-blue-500 sm:flex-none"
                  aria-label="Format filter"
                >
                  <option value="">All formats</option>
                  <option value="pdf">PDF</option>
                  <option value="markdown">Markdown</option>
                  <option value="text">Text</option>
                </select>
              </div>
            </div>

            <div className="mt-5">
              {loading && debouncedQuery && (
                <div className="space-y-3" aria-label="Loading search results">
                  {[0, 1, 2].map((item) => (
                    <div key={item} className="animate-pulse rounded-xl border border-slate-200 bg-white p-5">
                      <div className="h-5 w-2/3 rounded bg-slate-200" />
                      <div className="mt-3 h-3 w-full rounded bg-slate-100" />
                      <div className="mt-2 h-3 w-4/5 rounded bg-slate-100" />
                    </div>
                  ))}
                </div>
              )}

              {!debouncedQuery && (
                <div className="grid min-h-72 place-items-center rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
                  <div>
                    <span className="mx-auto grid size-12 place-items-center rounded-full bg-blue-50 text-blue-600">
                      <Search size={22} />
                    </span>
                    <h2 className="mt-4 font-semibold text-slate-900">Search your secure workspace</h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Results are filtered by your role, department, and document ACL.
                    </p>
                  </div>
                </div>
              )}

              {!loading && response?.error && (
                <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
                  <AlertCircle className="mt-0.5 shrink-0" size={18} />
                  {response.error.message}
                </div>
              )}

              {!loading && response && !response.error && response.results.length === 0 && (
                <div className="grid min-h-56 place-items-center rounded-xl border border-slate-200 bg-white p-8 text-center">
                  <div>
                    <h2 className="font-semibold text-slate-900">No accessible results</h2>
                    <p className="mt-1 text-sm text-slate-500">
                      No matching chunks are available for <strong>{response.query}</strong> in your current security context.
                    </p>
                  </div>
                </div>
              )}

              {!loading && response && response.results.length > 0 && (
                <>
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-medium text-slate-600">
                      {response.hitCount} documents · {response.resultCount} chunks
                    </p>
                    <span className="flex items-center gap-1 rounded-full border border-emerald-200/80 bg-emerald-50/95 px-3 py-1.5 text-xs font-bold text-emerald-700 shadow-sm">
                      <ShieldCheck size={13} />
                      Pre-filter ACL Enforced · {response.resultCount} Results · {response.latencyMs} ms
                    </span>
                  </div>
                  <div className="space-y-3">
                    {response.results.map((result) => (
                      <article
                        key={`${result.documentId}-${result.chunkIndex}`}
                        className={`rounded-xl border border-slate-200 bg-white p-4 shadow-md transition duration-300 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-xl sm:p-5 ${resultAccentStyles[result.visibility]}`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="min-w-0">
                            <h2 className="font-semibold text-slate-950">{result.title}</h2>
                            <p className="mt-1 truncate text-xs text-slate-500">{result.fileName}</p>
                          </div>
                          <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ${visibilityStyles[result.visibility]}`}>
                            {result.visibility}
                          </span>
                        </div>
                        <p
                          className="mt-4 text-sm leading-6 text-slate-700 [&_mark]:rounded [&_mark]:bg-blue-100 [&_mark]:px-0.5 [&_mark]:text-blue-800"
                          dangerouslySetInnerHTML={{ __html: result.snippet }}
                        />
                        <div className="mt-4 flex flex-wrap gap-2 text-xs font-medium text-slate-500">
                          <span className="rounded-md bg-slate-100 px-2 py-1">Score {result.score}</span>
                          <span className="rounded-md bg-slate-100 px-2 py-1">Chunk {result.chunkIndex + 1}</span>
                        </div>
                      </article>
                    ))}
                  </div>
                </>
              )}
            </div>
          </section>

          <aside className="h-fit rounded-2xl border border-blue-200/70 bg-blue-50 p-5 shadow-lg lg:col-span-4 xl:col-span-3 lg:sticky lg:top-24">
            <div className="flex items-center gap-2 text-slate-950">
              <ShieldCheck size={18} className="text-blue-600" />
              <h2 className="font-semibold">Security context</h2>
            </div>
            {session ? (
              <dl className="mt-4 space-y-4 text-sm">
                <div>
                  <dt className="text-xs font-medium text-slate-500">Active role</dt>
                  <dd className="mt-1 font-bold text-slate-900">{session.user.role}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500">Department</dt>
                  <dd className="mt-1 font-medium text-slate-800">{session.user.department}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500">Workspace</dt>
                  <dd className="mt-1 font-medium text-slate-800">{session.workspace?.name ?? "Acme Corp"}</dd>
                </div>
              </dl>
            ) : (
              <p className="mt-4 text-sm text-slate-500">Loading session...</p>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
}
