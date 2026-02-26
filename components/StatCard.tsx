interface Props {
  icon: React.ReactNode;
  label: string;
  value: number;
  color: string;
}
export default function StatCard({ icon, label, value, color }: Props) {
  return (
    <div className="card p-5 flex items-start gap-4">
      <div className="p-2.5 rounded-lg" style={{ background: `${color}18`, color }}>
        {icon}
      </div>
      <div>
        <p className="text-slate-400 text-xs font-mono uppercase tracking-wider">{label}</p>
        <p className="text-2xl font-bold text-white font-mono mt-1" style={{ color }}>{value}</p>
      </div>
    </div>
  );
}
