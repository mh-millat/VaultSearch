"use client";

import { AlertTriangle } from "lucide-react";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="grid min-h-[calc(100vh-120px)] place-items-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-xl border border-red-200 bg-white p-6 text-center shadow-sm">
        <AlertTriangle className="mx-auto text-red-600" size={24} />
        <h1 className="mt-3 text-lg font-bold text-slate-950">VaultSearch encountered an error</h1>
        <p className="mt-2 text-sm text-slate-500">The requested view could not be loaded. Try again.</p>
        <button
          type="button"
          onClick={reset}
          className="mt-5 h-10 rounded-lg bg-blue-600 px-4 text-sm font-bold text-white hover:bg-blue-700"
        >
          Try again
        </button>
      </div>
    </main>
  );
}
