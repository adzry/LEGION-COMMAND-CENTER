interface Node { id: string; type: string; properties: Record<string, unknown>; }
interface Props { nodes: Node[]; colors: Record<string, string>; fallback?: boolean; }

const FALLBACK = [
  { id: 'vuln_a3c73348', type: 'vulnerability_node', properties: { name: 'OpenSSH Terrapin Attack', severity: 'medium', target: 'scanme.nmap.org:22', created_at: '2026-02-23T13:30:16Z' } },
  { id: 'analysis_10', type: 'analysis_report', properties: { focus: 'infrastructure', risk_score: 7, created_at: '2026-02-23T13:47:00Z' } },
  { id: 'domain_8b7e7782', type: 'domain_node', properties: { fqdn: 'scanme.nmap.org', source: 'ATLAS_AG-20', created_at: '2026-02-23T12:06:15Z' } },
];

function getLabel(n: Node): string {
  const p = n.properties;
  if (n.type === 'domain_node') return String(p.fqdn || p.id || n.id);
  if (n.type === 'vulnerability_node') return String(p.name || p.cve_id || p.finding || n.id).slice(0, 45);
  if (n.type === 'analysis_report') return `Analysis · risk ${p.risk_score ?? '?'} · ${p.focus || 'general'}`;
  if (n.type === 'identity_node') return String(p.target || n.id);
  if (n.type === 'mission_record') return String(p.mission_id || n.id);
  return String(p.id || n.id).slice(0, 40);
}

export default function RecentFeed({ nodes, colors, fallback }: Props) {
  const items = fallback || !nodes.length ? FALLBACK : nodes;
  return (
    <div className="space-y-2">
      {items.map((n, i) => (
        <div key={n.id + i} className="flex items-center gap-3 py-2 border-b border-[#1a2a3a] last:border-0">
          <span className="w-2 h-2 rounded-full shrink-0" style={{ background: colors[n.type] || '#666' }} />
          <span className="text-xs font-mono text-slate-500 shrink-0 w-32">{n.type.replace('_node', '').replace('_', ' ')}</span>
          <span className="text-sm text-slate-300 flex-1 truncate">{getLabel(n)}</span>
          {n.properties.created_at && (
            <span className="text-xs text-slate-600 shrink-0">
              {new Date(String(n.properties.created_at)).toLocaleTimeString()}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
