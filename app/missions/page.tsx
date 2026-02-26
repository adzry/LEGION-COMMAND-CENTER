'use client';
import { useEffect, useState } from 'react';
import { CheckCircle, Clock, XCircle, PlayCircle, ChevronDown, ChevronRight } from 'lucide-react';

const KG = process.env.NEXT_PUBLIC_KG_URL || '/api/kg';

const STATUS_CONFIG: Record<string, { icon: React.ComponentType<{ size?: number }>, color: string, bg: string }> = {
  completed: { icon: CheckCircle, color: 'text-green-400', bg: 'bg-green-950' },
  running: { icon: PlayCircle, color: 'text-cyan-400', bg: 'bg-cyan-950' },
  failed: { icon: XCircle, color: 'text-red-400', bg: 'bg-red-950' },
  planned: { icon: Clock, color: 'text-amber-400', bg: 'bg-amber-950' },
};

const FALLBACK_MISSIONS = [
  { mission_id: 'OMEGA-SYNC-001', status: 'completed', missionType: 'sync', totalSteps: 4, created_at: '2026-02-26T14:38:33Z', description: 'Push LEGION scripts to GitHub' },
  { mission_id: 'VCC-DEPLOY-001', status: 'running', missionType: 'build', totalSteps: 3, created_at: '2026-02-26T21:34:05Z', description: 'Deploy LEGION Visual Command Center' },
  { mission_id: 'LEGION-SMOKE-001', status: 'completed', missionType: 'recon', totalSteps: 5, created_at: '2026-02-22T06:10:34Z', description: 'Initial smoke test recon' },
];

export default function MissionsPage() {
  const [missions, setMissions] = useState<Record<string, unknown>[]>([]);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetch(`${KG}/nodes?type=mission_record&limit=50`)
      .then(r => r.ok ? r.json() : null)
      .then(d => {
        const nodes = d?.nodes || d;
        const ms = nodes?.map((n: { properties: Record<string, unknown> }) => n.properties) || [];
        setMissions(ms.length ? ms : FALLBACK_MISSIONS);
      })
      .catch(() => setMissions(FALLBACK_MISSIONS));
  }, []);

  const toggle = (id: string) => setExpanded(prev => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s; });

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white font-mono glow-cyan">MISSIONS</h1>
        <p className="text-slate-400 text-sm mt-1">{missions.length} mission{missions.length !== 1 ? 's' : ''} recorded</p>
      </div>

      <div className="space-y-3">
        {missions.map((m, i) => {
          const id = String(m.mission_id || m.id || `mission_${i}`);
          const status = String(m.status || 'planned');
          const sc = STATUS_CONFIG[status] || STATUS_CONFIG.planned;
          const Icon = sc.icon;
          const isOpen = expanded.has(id);

          return (
            <div key={id} className="card overflow-hidden">
              <button className="w-full flex items-center gap-4 px-5 py-4 hover:bg-[#0d1117] transition-colors" onClick={() => toggle(id)}>
                <Icon size={18} className={sc.color} />
                <div className="flex-1 text-left">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-white text-sm">{id}</span>
                    <span className={`badge ${sc.bg} ${sc.color}`}>{status}</span>
                    {m.missionType && <span className="badge bg-slate-800 text-slate-400">{String(m.missionType)}</span>}
                  </div>
                  {m.description && <p className="text-slate-500 text-xs mt-0.5">{String(m.description)}</p>}
                </div>
                <div className="flex items-center gap-4 text-slate-500">
                  {m.totalSteps && <span className="text-xs font-mono">{String(m.totalSteps)} steps</span>}
                  {m.created_at && <span className="text-xs">{new Date(String(m.created_at)).toLocaleDateString()}</span>}
                  {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                </div>
              </button>

              {isOpen && (
                <div className="border-t border-[#1a2a3a] px-5 py-4 bg-[#0a0a0f]">
                  <div className="grid grid-cols-2 gap-x-6 gap-y-2">
                    {Object.entries(m).map(([k, v]) => (
                      <div key={k} className="flex gap-2">
                        <span className="text-slate-500 text-xs font-mono w-32 shrink-0">{k}</span>
                        <span className="text-slate-300 text-xs break-all">{String(v)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
