import { Music2, Heart, Folder, Sparkles } from 'lucide-react';
import { gradient } from '../../lib/format';

const ICONS = { music: Music2, heart: Heart, folder: Folder, smart: Sparkles };

// Generated cover art: a gradient, a 2x2 mosaic of track colours, or an icon tile.
export default function Cover({ colors, mosaic, icon = 'music', label, className = 'size-12', rounded = 'rounded-md', iconClass = 'size-1/3' }) {
  if (mosaic?.length >= 4) {
    return (
      <div className={`grid shrink-0 grid-cols-2 overflow-hidden shadow-lg shadow-black/40 ${rounded} ${className}`}>
        {mosaic.slice(0, 4).map((c, i) => (
          <div key={i} style={{ background: gradient(c, 160) }} />
        ))}
      </div>
    );
  }
  const Icon = ICONS[icon] || Music2;
  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden shadow-lg shadow-black/40 ${rounded} ${className}`}
      style={{ background: gradient(colors) }}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.25),transparent_60%)]" />
      {label ? (
        <span className="relative px-2 text-center text-[clamp(10px,22%,40px)] font-black leading-none tracking-tighter text-white/90 drop-shadow">{label}</span>
      ) : (
        <Icon className={`relative text-white/85 drop-shadow ${iconClass} ${icon === 'heart' ? 'fill-current' : ''}`} />
      )}
    </div>
  );
}
