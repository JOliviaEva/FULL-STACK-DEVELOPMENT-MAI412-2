import { useState } from 'react';
import { Link } from 'react-router-dom';
import { HelpCircle, ThumbsDown, ThumbsUp, TrendingUp, User, Disc3, X } from 'lucide-react';
import Cover from '../ui/Cover';
import PlayButton from '../ui/PlayButton';
import TrackMenu from './TrackMenu';
import { useLibrary } from '../../context/LibraryContext';

const REASON_ICON = { artist: User, genre: Disc3, trending: TrendingUp };

// Transparent recommendation card (Task 1 enhancement):
// shows WHY a track is recommended + one-tap like / not-interested feedback.
export default function RecommendationCard({ item, playing, onPlay, onDismiss }) {
  const { track, reason, score } = item;
  const { isLiked, toggleLike } = useLibrary();
  const [why, setWhy] = useState(false);
  const Icon = REASON_ICON[reason.type] || Disc3;
  const liked = isLiked(track._id);

  return (
    <div className="group relative flex animate-pop flex-col rounded-lg p-3 transition-colors hover:bg-white/[0.07]">
      <div className="relative">
        <Cover colors={track.colors} className="aspect-square w-full" iconClass="size-1/3" />
        <div className={`absolute bottom-2 right-2 transition-all ${playing ? 'opacity-100' : 'translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 max-md:translate-y-0 max-md:opacity-100'}`}>
          <PlayButton playing={playing} onClick={onPlay} />
        </div>
        <span className="absolute left-2 top-2 rounded-full bg-black/60 px-2 py-0.5 text-[11px] font-semibold text-white/90 backdrop-blur">{track.mood}</span>
      </div>

      <p className="mt-3 truncate font-bold tracking-tight">{track.title}</p>
      <Link to={`/search?q=${encodeURIComponent(track.artist)}`} className="truncate text-sm text-muted hover:text-white hover:underline">
        {track.artist}
      </Link>

      <button
        onClick={() => setWhy((w) => !w)}
        aria-expanded={why}
        className="mt-2 flex items-start gap-1.5 rounded-md text-left text-xs text-faint transition-colors hover:text-white"
      >
        <Icon className="mt-px size-3.5 shrink-0 text-brand" />
        <span className="line-clamp-2">{reason.text}</span>
      </button>

      {why && (
        <div className="absolute inset-x-2 bottom-14 z-10 animate-pop rounded-lg bg-[#2a2a2a] p-3.5 text-xs leading-relaxed text-white/90 shadow-2xl ring-1 ring-white/10">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="flex items-center gap-1.5 font-bold"><HelpCircle className="size-3.5 text-brand" /> Why this track?</span>
            <button onClick={() => setWhy(false)} aria-label="Close"><X className="size-3.5 text-muted hover:text-white" /></button>
          </div>
          <p>{reason.text}.</p>
          <p className="mt-1.5 text-muted">Match score {score}, based on your likes, plays and playlists. Playlists you excluded from your taste profile are ignored.</p>
        </div>
      )}

      <div className="mt-auto flex items-center gap-1 pt-2">
        <button
          onClick={() => toggleLike(track)}
          aria-pressed={liked}
          title="More like this"
          className={`rounded-full p-1.5 transition hover:bg-white/10 ${liked ? 'text-brand' : 'text-muted hover:text-white'}`}
        >
          <ThumbsUp className={`size-4 ${liked ? 'fill-current' : ''}`} />
        </button>
        <button onClick={() => onDismiss(track)} title="Not interested" className="rounded-full p-1.5 text-muted transition hover:bg-white/10 hover:text-white">
          <ThumbsDown className="size-4" />
        </button>
        <div className="ml-auto">
          <TrackMenu track={track} />
        </div>
      </div>
    </div>
  );
}
