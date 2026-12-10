export default function InsightCard({ title, description, icon: Icon }) {
  return (
    <div className="relative overflow-hidden rounded-sm border border-teal-500/25 bg-teal-50/60 p-5">
      <span className="absolute -right-4 -top-4 h-16 w-16 rounded-full bg-teal-500/10" aria-hidden="true" />
      <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-teal-500 text-paper-light">
        <Icon size={16} strokeWidth={1.75} />
      </span>
      <h4 className="relative mt-3 font-serif text-[1.05rem] font-semibold text-teal-800">{title}</h4>
      <p className="relative mt-1.5 text-[0.9rem] leading-relaxed text-ink-soft">{description}</p>
    </div>
  );
}
