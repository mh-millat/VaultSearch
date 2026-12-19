export default function Loading() {
  return (
    <main className="min-h-[calc(100vh-120px)] bg-slate-50">
      <div className="mx-auto max-w-[1680px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="h-5 w-28 animate-pulse rounded bg-slate-200" />
        <div className="mt-3 h-9 w-48 animate-pulse rounded bg-slate-200" />
        <div className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1fr)_280px]">
          <div className="h-28 animate-pulse rounded-xl border border-slate-200 bg-white" />
          <div className="h-52 animate-pulse rounded-xl border border-slate-200 bg-white" />
        </div>
      </div>
    </main>
  );
}
