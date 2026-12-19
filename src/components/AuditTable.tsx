interface AuditLog {
  id: string;
  userId: string;
  query: string;
  hitCount: number;
  latencyMs: number;
  createdAt: string;
}

export function AuditTable({ logs }: { logs: AuditLog[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px] text-left">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <th className="px-4 py-3">Query</th>
            <th className="px-4 py-3">User</th>
            <th className="px-4 py-3">Hits</th>
            <th className="px-4 py-3">Latency</th>
            <th className="px-4 py-3">Time</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {logs.map((log) => (
            <tr key={log.id} className="text-sm text-slate-700">
              <td className="max-w-[360px] px-4 py-3 font-medium text-slate-950">{log.query}</td>
              <td className="px-4 py-3 font-mono text-xs text-slate-500">{log.userId}</td>
              <td className="px-4 py-3">
                <span className={`rounded-full px-2 py-1 text-xs font-bold ${log.hitCount > 0 ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                  {log.hitCount}
                </span>
              </td>
              <td className="px-4 py-3">{log.latencyMs} ms</td>
              <td className="whitespace-nowrap px-4 py-3 text-slate-500">
                {new Date(log.createdAt).toLocaleString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {logs.length === 0 && (
        <div className="p-10 text-center text-sm text-slate-500">No audit records found.</div>
      )}
    </div>
  );
}
