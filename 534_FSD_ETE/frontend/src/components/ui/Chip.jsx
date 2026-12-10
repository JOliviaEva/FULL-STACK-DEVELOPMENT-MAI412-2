// Filter chip / pill toggle
export default function Chip({ active = false, children, className = '', dot, ...props }) {
  return (
    <button
      aria-pressed={active}
      className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium transition-colors ${
        active ? 'bg-white text-black' : 'bg-white/[0.07] text-white hover:bg-white/[0.14]'
      } ${className}`}
      {...props}
    >
      {dot && <span className="size-2 rounded-full" style={{ background: dot }} />}
      {children}
    </button>
  );
}

export function TagPill({ tag, onRemove, size = 'sm' }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full bg-white/[0.08] font-medium text-white/90 ${size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm'}`}>
      <span className="size-1.5 rounded-full" style={{ background: tag.color }} />#{tag.name}
      {onRemove && (
        <button onClick={onRemove} aria-label={`Remove ${tag.name}`} className="-mr-0.5 text-muted hover:text-white">×</button>
      )}
    </span>
  );
}
