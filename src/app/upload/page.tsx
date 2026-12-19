"use client";

import { useEffect, useRef, useState, type DragEvent } from "react";
import { AlertTriangle, CheckCircle2, UploadCloud } from "lucide-react";

export default function UploadPage() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [visibility, setVisibility] = useState("PUBLIC");
  const [department, setDepartment] = useState("Engineering");
  const [allowedRoles, setAllowedRoles] = useState("ADMIN,MANAGER");
  const [sessionRole, setSessionRole] = useState("VIEWER");
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => setSessionRole(data?.user?.role ?? "VIEWER"))
      .catch(() => setSessionRole("VIEWER"));
  }, []);

  function selectFile(nextFile: File | undefined) {
    if (!nextFile) return;
    setFile(nextFile);
    setTitle(nextFile.name.replace(/\.[^.]+$/, ""));
    setFeedback("");
    setError("");
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    selectFile(event.dataTransfer.files[0]);
  }

  async function upload() {
    if (!file) {
      setError("Choose a PDF, Markdown, or text file.");
      return;
    }
    setUploading(true);
    setFeedback("");
    setError("");
    const form = new FormData();
    form.set("file", file);
    form.set("title", title);
    form.set("visibility", visibility);
    if (visibility === "DEPT") form.set("department", department);
    form.set(
      "allowedRoles",
      JSON.stringify(
        allowedRoles
          .split(",")
          .map((role) => role.trim())
          .filter((role) => role === "ADMIN" || role === "MANAGER" || role === "VIEWER"),
      ),
    );

    try {
      const response = await fetch("/api/docs/upload", { method: "POST", body: form });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error?.message || "Upload failed");
      setFeedback(`${data.document.title} uploaded with ${data.document.chunkCount} chunks.`);
      setFile(null);
    } catch (item: unknown) {
      setError(item instanceof Error ? item.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  const canUpload = sessionRole === "ADMIN" || sessionRole === "MANAGER";

  return (
    <main className="min-h-[calc(100vh-120px)] bg-slate-50">
      <div className="mx-auto max-w-[1680px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <p className="text-sm font-semibold text-blue-600">Content ingestion</p>
        <h1 className="mt-1 text-2xl font-bold text-slate-950 sm:text-3xl">Upload document</h1>

        {!canUpload && (
          <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            <AlertTriangle className="mt-0.5 shrink-0" size={18} />
            <div>
              <strong>Viewer access restricted.</strong>
              <p className="mt-1">Only Admin and Manager roles can upload documents.</p>
            </div>
          </div>
        )}

        <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
          <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
            <div
              onDragOver={(event) => event.preventDefault()}
              onDragEnter={(event) => event.preventDefault()}
              onDragLeave={(event) => event.preventDefault()}
              onDrop={onDrop}
              onClick={() => canUpload && inputRef.current?.click()}
              className={`grid min-h-72 cursor-pointer place-items-center rounded-xl border-2 border-dashed p-6 text-center ${
                canUpload ? "border-blue-300 bg-blue-50/40" : "cursor-not-allowed border-slate-200 bg-slate-50"
              }`}
            >
              <input
                ref={inputRef}
                type="file"
                accept=".pdf,.md,.txt,application/pdf,text/plain,text/markdown"
                className="hidden"
                onChange={(event) => selectFile(event.target.files?.[0])}
                disabled={!canUpload}
              />
              <div>
                <span className="mx-auto grid size-12 place-items-center rounded-full bg-white text-blue-600 shadow-sm ring-1 ring-blue-100">
                  <UploadCloud size={23} />
                </span>
                <p className="mt-4 font-semibold text-slate-900">
                  {file ? file.name : "Drop a PDF, Markdown, or text file"}
                </p>
                <p className="mt-1 text-sm text-slate-500">Maximum 10 MB</p>
              </div>
            </div>
          </section>

          <aside className="h-fit rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="font-semibold text-slate-950">Document metadata</h2>
            <div className="mt-4 space-y-4">
              <label className="block text-sm">
                <span className="mb-1.5 block font-medium text-slate-700">Title</span>
                <input
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500"
                />
              </label>
              <label className="block text-sm">
                <span className="mb-1.5 block font-medium text-slate-700">Visibility</span>
                <select
                  value={visibility}
                  onChange={(event) => setVisibility(event.target.value)}
                  className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500"
                >
                  <option value="PUBLIC">PUBLIC</option>
                  <option value="DEPT">DEPARTMENT</option>
                  <option value="RESTRICTED">RESTRICTED</option>
                </select>
              </label>
              {visibility === "DEPT" && (
                <label className="block text-sm">
                  <span className="mb-1.5 block font-medium text-slate-700">Department</span>
                  <input
                    value={department}
                    onChange={(event) => setDepartment(event.target.value)}
                    className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500"
                  />
                </label>
              )}
              <label className="block text-sm">
                <span className="mb-1.5 block font-medium text-slate-700">Allowed roles</span>
                <select
                  value={allowedRoles}
                  onChange={(event) => setAllowedRoles(event.target.value)}
                  className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500"
                >
                  <option value="ADMIN,MANAGER,VIEWER">All roles</option>
                  <option value="ADMIN,MANAGER">Admin + Manager</option>
                  <option value="ADMIN">Admin only</option>
                </select>
              </label>
              {feedback && (
                <div className="flex gap-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">
                  <CheckCircle2 size={18} className="shrink-0" />
                  {feedback}
                </div>
              )}
              {error && (
                <div className="flex gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  <AlertTriangle size={18} className="shrink-0" />
                  {error}
                </div>
              )}
              <button
                type="button"
                disabled={!canUpload || uploading}
                onClick={upload}
                className="h-11 w-full rounded-lg bg-blue-600 text-sm font-bold text-white shadow-sm hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {uploading ? "Uploading..." : "Upload and index"}
              </button>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
