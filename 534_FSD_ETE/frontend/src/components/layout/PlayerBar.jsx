import { Link } from 'react-router-dom';
import { Pause, Play, Repeat, Repeat1, Shuffle, SkipBack, SkipForward, Volume1, Volume2, VolumeX, ListMusic } from 'lucide-react';
import Cover from '../ui/Cover';
import LikeButton from '../music/LikeButton';
import { usePlayer } from '../../context/PlayerContext';
import { formatDuration } from '../../lib/format';

function contextLink(ctx) {
  if (ctx.type === 'playlist' && ctx.id) return `/playlist/${ctx.id}`;
  if (ctx.type === 'liked') return '/liked';
  return null;
}

export default function PlayerBar() {
  const p = usePlayer();
  const { current, isPlaying, progress, volume, muted } = p;
  const pct = current ? (progress / current.duration) * 100 : 0;
  const VolumeIcon = muted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;
  const link = contextLink(p.context);

  return (
    <>
      {/* Desktop player */}
      <footer className="hidden h-[72px] shrink-0 grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_minmax(0,1fr)] items-center gap-4 px-2 md:grid" aria-label="Player">
        <div className="flex min-w-0 items-center gap-3">
          {current ? (
            <>
              <Cover colors={current.colors} className="size-14" />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium hover:underline">{link ? <Link to={link}>{current.title}</Link> : current.title}</p>
                <Link to={`/search?q=${encodeURIComponent(current.artist)}`} className="truncate text-xs text-muted hover:text-white hover:underline">{current.artist}</Link>
              </div>
              <LikeButton track={current} />
            </>
          ) : (
            <p className="px-2 text-sm text-faint">Pick a song to start listening</p>
          )}
        </div>

        <div className="flex flex-col items-center gap-1">
          <div className="flex items-center gap-4">
            <button onClick={p.toggleShuffle} aria-pressed={p.shuffle} aria-label="Shuffle" title="Shuffle" className={`relative p-1 transition hover:scale-105 ${p.shuffle ? 'text-brand' : 'text-muted hover:text-white'}`}>
              <Shuffle className="size-4" />
              {p.shuffle && <span className="absolute -bottom-1 left-1/2 size-1 -translate-x-1/2 rounded-full bg-brand" />}
            </button>
            <button onClick={p.prev} disabled={!current} aria-label="Previous" className="p-1 text-muted transition hover:text-white disabled:opacity-40"><SkipBack className="size-5 fill-current" /></button>
            <button onClick={p.toggle} disabled={!current} aria-label={isPlaying ? 'Pause' : 'Play'} className="flex size-9 items-center justify-center rounded-full bg-white text-black transition hover:scale-105 active:scale-95 disabled:opacity-40">
              {isPlaying ? <Pause className="size-4 fill-current" /> : <Play className="size-4 translate-x-px fill-current" />}
            </button>
            <button onClick={p.next} disabled={!current} aria-label="Next" className="p-1 text-muted transition hover:text-white disabled:opacity-40"><SkipForward className="size-5 fill-current" /></button>
            <button onClick={p.cycleRepeat} aria-label={`Repeat: ${p.repeat}`} title={`Repeat: ${p.repeat}`} className={`relative p-1 transition hover:scale-105 ${p.repeat !== 'off' ? 'text-brand' : 'text-muted hover:text-white'}`}>
              {p.repeat === 'one' ? <Repeat1 className="size-4" /> : <Repeat className="size-4" />}
              {p.repeat !== 'off' && <span className="absolute -bottom-1 left-1/2 size-1 -translate-x-1/2 rounded-full bg-brand" />}
            </button>
          </div>
          <div className="flex w-full max-w-xl items-center gap-2 text-[11px] tabular-nums text-muted">
            <span className="w-10 text-right">{formatDuration(progress)}</span>
            <input
              type="range"
              className="slider flex-1"
              min={0}
              max={current?.duration || 1}
              step={1}
              value={Math.min(progress, current?.duration || 0)}
              onChange={(e) => p.seek(Number(e.target.value))}
              disabled={!current}
              aria-label="Seek"
              style={{ '--val': `${pct}%` }}
            />
            <span className="w-10">{formatDuration(current?.duration || 0)}</span>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pr-2">
          <button onClick={() => p.setQueueOpen(!p.queueOpen)} aria-pressed={p.queueOpen} aria-label="Queue" title="Queue" className={`p-1.5 transition ${p.queueOpen ? 'text-brand' : 'text-muted hover:text-white'}`}>
            <ListMusic className="size-4" />
          </button>
          <button onClick={p.toggleMute} aria-label={muted ? 'Unmute' : 'Mute'} className="p-1.5 text-muted transition hover:text-white">
            <VolumeIcon className="size-4" />
          </button>
          <input
            type="range"
            className="slider w-24 lg:w-28"
            min={0}
            max={1}
            step={0.01}
            value={muted ? 0 : volume}
            onChange={(e) => p.setVolume(Number(e.target.value))}
            aria-label="Volume"
            style={{ '--val': `${(muted ? 0 : volume) * 100}%` }}
          />
        </div>
      </footer>

      {/* Mobile mini player */}
      {current && (
        <div className="fixed inset-x-2 bottom-[4.25rem] z-40 md:hidden">
          <div
            className="relative flex items-center gap-3 overflow-hidden rounded-lg p-2 pr-3 shadow-xl shadow-black/50"
            style={{ background: `linear-gradient(90deg, ${current.colors[1]}, #282828)` }}
          >
            <Cover colors={current.colors} className="size-10" rounded="rounded" />
            <button className="min-w-0 flex-1 text-left" onClick={() => p.setQueueOpen(true)}>
              <p className="truncate text-sm font-bold">{current.title}</p>
              <p className="truncate text-xs text-white/70">{current.artist}</p>
            </button>
            <LikeButton track={current} size="size-5" />
            <button onClick={p.toggle} aria-label={isPlaying ? 'Pause' : 'Play'} className="p-1">
              {isPlaying ? <Pause className="size-6 fill-current" /> : <Play className="size-6 fill-current" />}
            </button>
            <div className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-white/20">
              <div className="h-full rounded-full bg-white" style={{ width: `${pct}%` }} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
