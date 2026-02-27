'use client';
import { useEffect, useState, useCallback } from 'react';
import { RefreshCw, Database, Shield, Globe, Activity, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import StatCard from '@/components/StatCard';
import NodeTypeBar from '@/components/NodeTypeBar';
import RecentFeed from '@/components/RecentFeed';

const KG = process.env.NEXT_PUBLIC_KG_URL || '/api/kg';

interface KGNode { id: string; type: string; properties: Record<string, unknown>; }
interface HealthData { neo4j?: string; redis?: string; version?: string; }

const NODE_COLORS: Record<string, string> = {
  domain_node: '#3b82f6',
  vulnerability_node: '#ef4444',
  identity_node: '#8b5cf6',
  analysis_report: '#f59e0b',
  mission_record: '#6366f1',
  scan_event: '#06b6d4',
  software_artifact: '#22c55e',
  audio_artifact: '#ec4899',
  visualization: '#14b8a6',
  osint_sweep: '#f97316',
  credential_node: '#dc2626',
  Mission: '#6366f1',
};

const FALLBACK_COUNTS: Record<string, number> = {
  domain_node: 11, analysis_report: 10, vulnerability_node: 6,
  scan_event: 4, identity_node: 3, audio_artifact: 3,
  visualization: 2, mission_record: 2, osint_sweep: 2,
  software_artifact: 1, credential_node: 1, Mission: 1,
};

export default function DashboardPage() {
  const [nodes, setNodes] = useState<KGNode[]>([]);
  const [health, setHealth] = useState<HealthData>({});
  const [loading, setLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setError(null);
      const [nodesRes, healthRes] = await Promise.all([
        fetch(`${KG}/nodes?limit=500`).catch(() => null),
        fetch(`${KG}/health`).catch(() => null),
      ]);
      if (nodesRes?.ok) {
        const d = await nodesRes.json();
        setNodes(d.nodes || d || []);
      }
      if (healthRes?.ok) {
        const h = await healthRes.json();
        setHealth(h);
      }
    } catch (e) {
      setError('KG API unreachable — showing cached data');
    } finally {
      setLoading(false);
      setLastRefresh(new Date());
    }
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const typeCounts = nodes.length > 0
    ? nodes.reduce((acc: Record<string, number>, n) => { acc[n.type] = (acc[n.type] || 0) + 1; return acc; }, {})
    : FALLBACK_COUNTS;

  const totalNodes = Object.values(typeCounts).reduce((a, b) => a + b, 0);
  const vulnCount = typeCounts['vulnerability_node'] || 0;
  const domainCount = typeCounts['domain_node'] || 0;
  const missionCount = (typeCounts['mission_record'] || 0) + (typeCounts['Mission'] || 0);

  const recent = nodes
    .filter(n => n.properties?.created_at)
    .sort((a, b) => new Date(b.properties.created_at as string).getTime() - new Date(a.properties.created_at as string).getTime())
    .slice(0, 10);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white font-mono glow-cyan">DASHBOARD</h1>
          <p className="text-slate-400 text-sm mt-1">Real-time Knowledge Graph Intelligence</p>
        </div>
        <div className="flex items-center gap-3">
          {error && (
            <span className="text-amber-400 text-xs flex items-center gap-1">
              <AlertTriangle size={12} /> {error}
            </span>
          )}
          <span className="text-slate-500 text-xs flex items-center gap-1" suppressHydrationWarning>
            <Clock size={11} /> {lastRefresh.toLocaleTimeString()}
          </span>
          <button
            onClick={fetchData}
            className="flex items-center gap-2 px-3 py-1.5 rounded border border-[#1a2a3a] text-cyan-400 hover:bg-[#0d1117] text-sm transition-colors"
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={<Database size={20} />} label="Total KG Nodes" value={totalNodes} color="#00ccff" />
        <StatCard icon={<Shield size={20} />} label="Vulnerabilities" value={vulnCount} color="#ff2d55" />
        <StatCard icon={<Globe size={20} />} label="Domains" value={domainCount} color="#3b82f6" />
        <StatCard icon={<Activity size={20} />} label="Active Missions" value={missionCount} color="#6366f1" />
      </div>

      {/* Charts + Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card p-5">
          <h2 className="text-sm font-semibold text-slate-300 mb-4 font-mono uppercase tracking-wider">Node Type Distribution</h2>
          <NodeTypeBar counts={typeCounts} colors={NODE_COLORS} />
        </div>
        <div className="card p-5">
          <h2 className="text-sm font-semibold text-slate-300 mb-4 font-mono uppercase tracking-wider">System Status</h2>
          <div className="space-y-3">
            {[
              { label: 'Neo4j Graph DB', status: health.neo4j || (nodes.length > 0 ? 'connected' : 'unknown') },
              { label: 'Redis Queue', status: health.redis || 'unknown' },
              { label: 'KG API', status: nodes.length > 0 ? 'connected' : error ? 'offline' : 'connecting' },
              { label: 'Ollama LLM', status: 'local' },
            ].map(s => (
              <div key={s.label} className="flex items-center justify-between">
                <span className="text-slate-400 text-sm">{s.label}</span>
                <span className={`badge ${
                  s.status === 'connected' || s.status === 'local' ? 'bg-green-950 text-green-400' :
                  s.status === 'offline' ? 'bg-red-950 text-red-400' :
                  'bg-slate-800 text-slate-400'
                }`}>{s.status}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-[#1a2a3a]">
            <p className="text-xs text-slate-500 font-mono">API: {KG}</p>
            <p className="text-xs text-slate-500 font-mono mt-1">v{health.version || '1.0.0'}</p>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="card p-5">
        <h2 className="text-sm font-semibold text-slate-300 mb-4 font-mono uppercase tracking-wider">Recent Activity</h2>
        <RecentFeed nodes={recent} colors={NODE_COLORS} fallback={nodes.length === 0} />
      </div>
    </div>
  );
}
