export default function StatCard({ label, value, icon: Icon, accent = "plum" }) {
  const accents = {
    plum: "text-plum-500 border-plum-500/20",
    rose: "text-rose-600 border-rose-500/20",
    teal: "text-teal-600 border-teal-500/20",
  };

  return (
    <div className="paper-card flex items-center gap-4 p-5 transition-transform duration-200 hover:-translate-y-0.5">
      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border ${accents[accent]}`}>
        <Icon size={18} strokeWidth={1.75} />
      </span>
      <div>
        <p className="font-serif text-2xl font-semibold text-ink">{value}</p>
        <p className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-ink-faint">{label}</p>
      </div>
    </div>
  );
}
