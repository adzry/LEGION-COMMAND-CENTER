interface Props {
  counts: Record<string, number>;
  colors: Record<string, string>;
}
export default function NodeTypeBar({ counts, colors }: Props) {
  const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1;
  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  return (
    <div className="space-y-2.5">
      {sorted.map(([type, count]) => (
        <div key={type} className="flex items-center gap-3">
          <span className="text-xs font-mono text-slate-500 w-36 shrink-0 truncate">{type.replace('_node', '').replace('_', ' ')}</span>
          <div className="flex-1 bg-[#1a2a3a] rounded-full h-1.5">
            <div className="h-1.5 rounded-full transition-all duration-500" style={{ width: `${(count / total) * 100}%`, background: colors[type] || '#666' }} />
          </div>
          <span className="text-xs font-mono text-slate-400 w-6 text-right">{count}</span>
        </div>
      ))}
    </div>
  );
}
