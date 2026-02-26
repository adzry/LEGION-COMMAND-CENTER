'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Globe, Map, Target, ChevronLeft, ChevronRight, Zap } from 'lucide-react';

const NAV = [
  { href: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/intel', icon: Globe, label: 'Intel' },
  { href: '/map', icon: Map, label: 'Knowledge Map' },
  { href: '/missions', icon: Target, label: 'Missions' },
];

export default function Shell({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const path = usePathname();

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <aside className={`flex flex-col bg-[#0d1117] border-r border-[#1a2a3a] transition-all duration-200 ${ collapsed ? 'w-14' : 'w-52' }`}>
        {/* Logo */}
        <div className={`flex items-center gap-2 px-4 h-14 border-b border-[#1a2a3a] shrink-0 ${ collapsed ? 'justify-center' : '' }`}>
          <Zap size={18} className="text-[#00ccff] shrink-0" />
          {!collapsed && <span className="font-mono font-bold text-white glow-cyan text-sm tracking-widest">LEGION</span>}
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 space-y-1 px-2">
          {NAV.map(item => {
            const active = path === item.href;
            return (
              <Link key={item.href} href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors ${
                  active ? 'bg-[#00ccff15] text-[#00ccff] border border-[#00ccff33]' : 'text-slate-500 hover:text-slate-300 hover:bg-[#1a2a3a]'
                } ${ collapsed ? 'justify-center' : '' }`}>
                <item.icon size={16} className="shrink-0" />
                {!collapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Collapse toggle */}
        <button onClick={() => setCollapsed(c => !c)}
          className="flex items-center justify-center h-10 border-t border-[#1a2a3a] text-slate-600 hover:text-slate-400 transition-colors">
          {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="flex items-center justify-between px-6 h-14 bg-[#0d1117] border-b border-[#1a2a3a] shrink-0">
          <span className="font-mono text-xs text-slate-500 uppercase tracking-widest">LEGION VISUAL COMMAND CENTER</span>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-xs">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-slate-500 font-mono">KG ONLINE</span>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto scrollbar-thin">
          {children}
        </main>
      </div>
    </div>
  );
}
