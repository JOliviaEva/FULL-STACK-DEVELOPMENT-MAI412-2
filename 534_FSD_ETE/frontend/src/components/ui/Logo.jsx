export function LogoMark({ className = 'size-8' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="32" fill="#1ed760" />
      <g fill="#000">
        <rect x="15" y="26" width="6" height="12" rx="3" />
        <rect x="25" y="17" width="6" height="30" rx="3" />
        <rect x="35" y="22" width="6" height="20" rx="3" />
        <rect x="45" y="28" width="5" height="8" rx="2.5" />
      </g>
    </svg>
  );
}

export default function Logo({ className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <LogoMark />
      <span className="text-xl font-extrabold tracking-tight">Sonora</span>
    </span>
  );
}
