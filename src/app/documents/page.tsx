"use client";

import { useEffect, useState } from "react";
import { FileText, ShieldCheck } from "lucide-react";

interface DocumentItem {
  id: string;
  title: string;
  fileName: string;
  mimeType: string;
  visibility: "PUBLIC" | "DEPT" | "RESTRICTED";
  department: string | null;
  updatedAt: string;
}

const badges = {
  PUBLIC: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  DEPT: "bg-amber-50 text-amber-700 ring-amber-200",
  RESTRICTED: "bg-red-50 text-red-700 ring-red-200",
};

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/docs")
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error?.message || "Failed to load documents");
        setDocuments(data.documents);
      })
      .catch((item: unknown) =>
        setError(item instanceof Error ? item.message : "Failed to load documents"),
      )
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="min-h-[calc(100vh-120px)] bg-slate-50">
      <div className="mx-auto max-w-[1680px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="mb-6">
          <p className="text-sm font-semibold text-blue-600">Workspace library</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-950 sm:text-3xl">Documents</h1>
        </div>
        {loading && (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3" aria-label="Loading documents">
            {[0, 1, 2].map((item) => (
              <div key={item} className="animate-pulse rounded-xl border border-slate-200 bg-white p-5">
                <div className="size-10 rounded-lg bg-slate-200" />
                <div className="mt-4 h-5 w-2/3 rounded bg-slate-200" />
                <div className="mt-2 h-3 w-1/2 rounded bg-slate-100" />
              </div>
            ))}
          </div>
        )}
        {error && <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">{error}</div>}
        {!loading && !error && (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {documents.map((document) => (
              <article key={document.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-blue-50 text-blue-600">
                    <FileText size={20} />
                  </span>
                  <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ${badges[document.visibility]}`}>
                    {document.visibility}
                  </span>
                </div>
                <h2 className="mt-4 font-semibold text-slate-950">{document.title}</h2>
                <p className="mt-1 truncate text-xs text-slate-500">{document.fileName}</p>
                <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
                  <ShieldCheck size={14} className="text-blue-600" />
                  {document.department ?? "Workspace-wide"}
                </div>
              </article>
            ))}
          </div>
        )}
        {!loading && !error && documents.length === 0 && (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
            No documents are visible in the active security context.
          </div>
        )}
      </div>
    </main>
  );
}
