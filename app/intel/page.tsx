'use client';
import { useEffect, useState, useMemo } from 'react';
import { Search, Globe, Shield, User, ChevronDown } from 'lucide-react';

const KG = process.env.NEXT_PUBLIC_KG_URL || '/api/kg';

interface KGNode { id: string; type: string; properties: Record<string, unknown>; }

const SEV_CONFIG: Record<string, { bg: string; text: string }> = {
  critical: { bg: 'bg-red-950', text: 'text-red-400' },
  high: { bg: 'bg-orange-950', text: 'text-orange-400' },
  medium: { bg: 'bg-yellow-950', text: 'text-yellow-400' },
  low: { bg: 'bg-green-950', text: 'text-green-400' },
  info: { bg: 'bg-slate-800', text: 'text-slate-400' },
};

const FALLBACK_DOMAINS = [
  { fqdn: 'scanme.nmap.org', ip_list: ['45.33.32.156', '2600:3c01::f03c:91ff:fe18:bb2f'], source: 'ATLAS_AG-20', created_at: '2026-02-23T11:35:09Z' },
  { fqdn: 'example.com', ip_list: ['93.184.216.34'], source: 'legion_smoke_test', created_at: '2026-02-22T06:10:34Z' },
];

const FALLBACK_VULNS = [
  { id: 'vuln_1', severity: 'medium', cve_id: 'CVE-2023-48795', name: 'OpenSSH Terrapin Attack', cvss: 5.9, target: 'scanme.nmap.org:22', tool: 'nuclei-v3.7.0', created_at: '2026-02-23T13:30:16Z' },
  { id: 'vuln_2', severity: 'low', cve_id: null, name: 'Apache mod_negotiation listing', cvss: null, target: 'scanme.nmap.org', tool: 'nuclei-v3.7.0', created_at: '2026-02-23T13:10:50Z' },
  { id: 'vuln_3', severity: 'info', cve_id: null, name: 'Missing HTTP Security Headers', cvss: null, target: 'github.com/adzry', tool: 'nuclei-v3.7.0', created_at: '2026-02-23T13:47:12Z' },
];

export default function IntelPage() {
  const [nodes, setNodes] = useState<KGNode[]>([]);
  const [search, setSearch] = useState('');
  const [sevFilter, setSevFilter] = useState('all');
  const [tab, setTab] = useState<'domains' | 'vulns' | 'identities'>('domains');

  useEffect(() => {
    fetch(`${KG}/nodes?limit=500`)
      .then(r => r.ok ? r.json() : null)
      .then(d => d && setNodes(d.nodes || d))
      .catch(() => {});
  }, []);

  const domains = useMemo(() => {
    const d = nodes.filter(n => n.type === 'domain_node').map(n => n.properties);
    return d.length ? d : FALLBACK_DOMAINS;
  }, [nodes]);

  const vulns = useMemo(() => {
    const v = nodes.filter(n => n.type === 'vulnerability_node').map(n => ({ id: n.id, ...n.properties }));
    return v.length ? v : FALLBACK_VULNS;
  }, [nodes]);

  const identities = useMemo(() => nodes.filter(n => n.type === 'identity_node').map(n => n.properties), [nodes]);

  const filteredDomains = domains.filter(d => !search || String(d.fqdn).includes(search));
  const filteredVulns = vulns
    .filter(v => sevFilter === 'all' || v.severity === sevFilter)
    .filter(v => !search || String(v.target || v.name || '').toLowerCase().includes(search.toLowerCase()));

  const tabs = [{ id: 'domains', label: 'Domains', icon: Globe, count: domains.length }, { id: 'vulns', label: 'Vulnerabilities', icon: Shield, count: vulns.length }, { id: 'identities', label: 'Identities', icon: User, count: identities.length }];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white font-mono glow-cyan">INTEL VIEW</h1>
          <p className="text-slate-400 text-sm mt-1">Domains · Vulnerabilities · Identities</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search..." className="pl-8 pr-3 py-1.5 bg-[#0d1117] border border-[#1a2a3a] rounded text-sm text-slate-300 placeholder-slate-600 focus:outline-none focus:border-[#00ccff44]" />
          </div>
          {tab === 'vulns' && (
            <select value={sevFilter} onChange={e => setSevFilter(e.target.value)} className="px-3 py-1.5 bg-[#0d1117] border border-[#1a2a3a] rounded text-sm text-slate-300 focus:outline-none">
              <option value="all">All Severities</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
              <option value="info">Info</option>
            </select>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-[#1a2a3a]">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id as typeof tab)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-mono transition-colors border-b-2 -mb-px ${
              tab === t.id ? 'border-[#00ccff] text-[#00ccff]' : 'border-transparent text-slate-500 hover:text-slate-300'
            }`}>
            <t.icon size={13} />{t.label}
            <span className="ml-1 px-1.5 py-0.5 bg-[#1a2a3a] rounded text-xs">{t.count}</span>
          </button>
        ))}
      </div>

      {/* Domains Table */}
      {tab === 'domains' && (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-[#1a2a3a]">
              {['FQDN', 'IP Addresses', 'Source Agent', 'Discovered'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-mono text-slate-500 uppercase tracking-wider">{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {filteredDomains.map((d, i) => (
                <tr key={i} className="border-b border-[#1a2a3a] hover:bg-[#0d1117] transition-colors">
                  <td className="px-4 py-3 font-mono text-[#00ccff]">{String(d.fqdn || '—')}</td>
                  <td className="px-4 py-3 text-slate-400 font-mono text-xs">{Array.isArray(d.ip_list) ? (d.ip_list as string[]).join(', ') || '—' : '—'}</td>
                  <td className="px-4 py-3"><span className="badge bg-slate-800 text-slate-300">{String(d.source || '—')}</span></td>
                  <td className="px-4 py-3 text-slate-500 text-xs">{d.created_at ? new Date(String(d.created_at)).toLocaleDateString() : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Vulns Table */}
      {tab === 'vulns' && (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-[#1a2a3a]">
              {['Severity', 'CVE / Name', 'Target', 'CVSS', 'Tool', 'Date'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-mono text-slate-500 uppercase tracking-wider">{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {filteredVulns.map((v, i) => {
                const s = String(v.severity || 'info');
                const sc = SEV_CONFIG[s] || SEV_CONFIG.info;
                return (
                  <tr key={i} className="border-b border-[#1a2a3a] hover:bg-[#0d1117] transition-colors">
                    <td className="px-4 py-3"><span className={`badge ${sc.bg} ${sc.text}`}>{s}</span></td>
                    <td className="px-4 py-3">
                      {v.cve_id && <span className="font-mono text-amber-400 text-xs mr-2">{String(v.cve_id)}</span>}
                      <span className="text-slate-300">{String(v.name || v.finding || '—').slice(0, 50)}</span>
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-400 text-xs">{String(v.target || '—')}</td>
                    <td className="px-4 py-3 font-mono text-slate-300">{v.cvss != null ? String(v.cvss) : '—'}</td>
                    <td className="px-4 py-3"><span className="badge bg-slate-800 text-slate-500">{String(v.tool || '—')}</span></td>
                    <td className="px-4 py-3 text-slate-500 text-xs">{v.created_at ? new Date(String(v.created_at)).toLocaleDateString() : '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Identities Table */}
      {tab === 'identities' && (
        <div className="card overflow-hidden">
          {identities.length === 0 ? (
            <div className="px-6 py-12 text-center text-slate-500">No identity nodes found in KG</div>
          ) : (
            <table className="w-full text-sm">
              <thead><tr className="border-b border-[#1a2a3a]">
                {['Target', 'Type', 'Platforms', 'Exposure Score'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-mono text-slate-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {identities.map((id, i) => (
                  <tr key={i} className="border-b border-[#1a2a3a] hover:bg-[#0d1117] transition-colors">
                    <td className="px-4 py-3 font-mono text-purple-400">{String(id.target || '—')}</td>
                    <td className="px-4 py-3"><span className="badge bg-purple-950 text-purple-400">{String(id.target_type || '—')}</span></td>
                    <td className="px-4 py-3 text-slate-300">{String(id.platform_count || '—')}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-[#1a2a3a] rounded-full h-1.5">
                          <div className="bg-purple-500 h-1.5 rounded-full" style={{ width: `${Math.min(100, Number(id.exposure_score) || 0)}%` }} />
                        </div>
                        <span className="text-xs text-slate-400 font-mono w-8">{String(id.exposure_score || 0)}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
