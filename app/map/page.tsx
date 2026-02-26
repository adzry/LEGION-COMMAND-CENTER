'use client';
import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { X, Layers } from 'lucide-react';

const KG = process.env.NEXT_PUBLIC_KG_URL || '/api/kg';

const NODE_COLORS: Record<string, string> = {
  domain_node: '#3b82f6', vulnerability_node: '#ef4444', identity_node: '#8b5cf6',
  analysis_report: '#f59e0b', mission_record: '#6366f1', scan_event: '#06b6d4',
  software_artifact: '#22c55e', audio_artifact: '#ec4899', visualization: '#14b8a6',
  osint_sweep: '#f97316', credential_node: '#dc2626', Mission: '#6366f1',
};

const DEFAULT: Record<string, string> = { '#777': '#777' };

interface KGNode { id: string; type: string; properties: Record<string, unknown>; x?: number; y?: number; }

const FALLBACK_NODES: KGNode[] = [
  { id: 'd1', type: 'domain_node', properties: { fqdn: 'scanme.nmap.org' } },
  { id: 'd2', type: 'domain_node', properties: { fqdn: 'example.com' } },
  { id: 'v1', type: 'vulnerability_node', properties: { name: 'CVE-2023-48795', severity: 'medium' } },
  { id: 'v2', type: 'vulnerability_node', properties: { name: 'Apache mod-neg', severity: 'low' } },
  { id: 'a1', type: 'analysis_report', properties: { focus: 'infrastructure', risk_score: 7 } },
  { id: 'a2', type: 'analysis_report', properties: { focus: 'vulnerability', risk_score: 5 } },
  { id: 'm1', type: 'mission_record', properties: { status: 'completed', missionType: 'recon' } },
  { id: 'i1', type: 'identity_node', properties: { target: 'user@example.com', target_type: 'email' } },
  { id: 's1', type: 'software_artifact', properties: { name: 'LEGION VCC' } },
];

const FALLBACK_LINKS = [
  { source: 'd1', target: 'v1' }, { source: 'd1', target: 'v2' },
  { source: 'd1', target: 'a1' }, { source: 'd2', target: 'a2' },
  { source: 'm1', target: 'd1' }, { source: 'm1', target: 'd2' },
  { source: 'a1', target: 'v1' }, { source: 'i1', target: 'a2' },
  { source: 's1', target: 'm1' },
];

export default function MapPage() {
  const svgRef = useRef<SVGSVGElement>(null);
  const [nodes, setNodes] = useState<KGNode[]>([]);
  const [selected, setSelected] = useState<KGNode | null>(null);
  const [activeTypes, setActiveTypes] = useState<Set<string>>(new Set());
  const [allTypes, setAllTypes] = useState<string[]>([]);

  useEffect(() => {
    fetch(`${KG}/nodes?limit=500`)
      .then(r => r.ok ? r.json() : null)
      .then(d => { const ns = d?.nodes || d; if (ns?.length) setNodes(ns); else setNodes(FALLBACK_NODES); })
      .catch(() => setNodes(FALLBACK_NODES));
  }, []);

  useEffect(() => {
    if (!nodes.length) return;
    const types = [...new Set(nodes.map(n => n.type))];
    setAllTypes(types);
    setActiveTypes(new Set(types));
  }, [nodes]);

  useEffect(() => {
    if (!nodes.length || !svgRef.current) return;
    const el = svgRef.current;
    const W = el.clientWidth || 900;
    const H = el.clientHeight || 600;
    d3.select(el).selectAll('*').remove();

    const filteredNodes = nodes.filter(n => activeTypes.has(n.type));
    const nodeIds = new Set(filteredNodes.map(n => n.id));
    const links = FALLBACK_LINKS
      .filter(l => nodeIds.has(l.source as string) && nodeIds.has(l.target as string))
      .map(l => ({ ...l }));

    const svg = d3.select(el).append('g');
    d3.select(el).call(
      d3.zoom<SVGSVGElement, unknown>().scaleExtent([0.3, 3]).on('zoom', e => svg.attr('transform', e.transform))
    );

    const sim = d3.forceSimulation(filteredNodes as d3.SimulationNodeDatum[])
      .force('link', d3.forceLink(links).id((d: d3.SimulationNodeDatum) => (d as KGNode).id).distance(90))
      .force('charge', d3.forceManyBody().strength(-200))
      .force('center', d3.forceCenter(W / 2, H / 2))
      .force('collision', d3.forceCollide(30));

    const link = svg.append('g').selectAll('line').data(links).enter().append('line')
      .attr('stroke', '#1a2a3a').attr('stroke-width', 1.5).attr('stroke-opacity', 0.6);

    const node = svg.append('g').selectAll('g').data(filteredNodes).enter().append('g')
      .style('cursor', 'pointer')
      .call(d3.drag<SVGGElement, KGNode>()
        .on('start', (e, d) => { if (!e.active) sim.alphaTarget(0.3).restart(); d.x = e.x; d.y = e.y; })
        .on('drag', (e, d) => { d.x = e.x; d.y = e.y; })
        .on('end', (e, d) => { if (!e.active) sim.alphaTarget(0); })
      )
      .on('click', (e, d) => setSelected(d));

    node.append('circle').attr('r', 14)
      .attr('fill', d => `${NODE_COLORS[d.type] || '#666'}22`)
      .attr('stroke', d => NODE_COLORS[d.type] || '#666')
      .attr('stroke-width', 1.5);

    node.append('text').text(d => {
      if (d.type === 'domain_node') return String(d.properties.fqdn || '').slice(0, 12);
      if (d.type === 'vulnerability_node') return String(d.properties.cve_id || d.properties.name || '').slice(0, 12);
      return d.type.replace('_node', '').slice(0, 10);
    }).attr('text-anchor', 'middle').attr('dy', 26)
      .attr('fill', d => NODE_COLORS[d.type] || '#888')
      .attr('font-size', '9px').attr('font-family', 'JetBrains Mono, monospace');

    sim.on('tick', () => {
      link.attr('x1', d => (d.source as KGNode).x || 0).attr('y1', d => (d.source as KGNode).y || 0)
          .attr('x2', d => (d.target as KGNode).x || 0).attr('y2', d => (d.target as KGNode).y || 0);
      node.attr('transform', d => `translate(${d.x || 0},${d.y || 0})`);
    });
  }, [nodes, activeTypes]);

  return (
    <div className="p-6 h-full flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white font-mono glow-cyan">KNOWLEDGE MAP</h1>
          <p className="text-slate-400 text-sm mt-1">Force-directed graph — drag, zoom, click nodes</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {allTypes.map(t => (
            <button key={t} onClick={() => setActiveTypes(prev => { const s = new Set(prev); s.has(t) ? s.delete(t) : s.add(t); return s; })}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded border text-xs font-mono transition-colors ${
                activeTypes.has(t) ? 'border-current' : 'border-[#1a2a3a] text-slate-600'
              }`}
              style={{ color: activeTypes.has(t) ? NODE_COLORS[t] : undefined }}>
              <span className="w-2 h-2 rounded-full" style={{ background: activeTypes.has(t) ? NODE_COLORS[t] : '#333' }} />
              {t.replace('_node', '').replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      <div className="relative flex-1 card overflow-hidden" style={{ minHeight: '500px' }}>
        <svg ref={svgRef} className="w-full h-full" style={{ minHeight: '500px' }} />

        {selected && (
          <div className="absolute top-4 right-4 w-72 card p-4 space-y-2 shadow-xl border-[#1a2a3a]">
            <div className="flex items-center justify-between">
              <span className="badge" style={{ background: `${NODE_COLORS[selected.type]}22`, color: NODE_COLORS[selected.type] }}>{selected.type}</span>
              <button onClick={() => setSelected(null)} className="text-slate-500 hover:text-white"><X size={14} /></button>
            </div>
            <p className="text-xs font-mono text-slate-500 break-all">{selected.id}</p>
            <div className="space-y-1.5 max-h-64 overflow-y-auto scrollbar-thin">
              {Object.entries(selected.properties).map(([k, v]) => (
                <div key={k} className="flex gap-2">
                  <span className="text-slate-500 text-xs shrink-0 w-28 font-mono">{k}</span>
                  <span className="text-slate-300 text-xs break-all">{Array.isArray(v) ? (v as string[]).join(', ') : String(v)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
