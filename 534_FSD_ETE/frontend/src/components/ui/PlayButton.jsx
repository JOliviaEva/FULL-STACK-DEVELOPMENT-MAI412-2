import { Pause, Play } from 'lucide-react';

// The big round green play / pause button
export default function PlayButton({ playing = false, onClick, size = 'md', className = '', label }) {
  const s = { sm: 'size-10', md: 'size-12', lg: 'size-14' }[size];
  const i = { sm: 'size-4', md: 'size-5', lg: 'size-6' }[size];
  return (
    <button
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onClick?.(e);
      }}
      aria-label={label || (playing ? 'Pause' : 'Play')}
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-brand text-black shadow-lg shadow-black/40 transition-all hover:scale-105 hover:bg-[#3be477] active:scale-95 ${s} ${className}`}
    >
      {playing ? <Pause className={`${i} fill-current`} /> : <Play className={`${i} translate-x-px fill-current`} />}
    </button>
  );
}
