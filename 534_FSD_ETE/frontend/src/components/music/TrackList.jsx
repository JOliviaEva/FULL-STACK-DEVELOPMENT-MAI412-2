import { Link } from 'react-router-dom';
import { Clock3, Pause, Play } from 'lucide-react';
import Cover from '../ui/Cover';
import LikeButton from './LikeButton';
import TrackMenu from './TrackMenu';
import { usePlayer } from '../../context/PlayerContext';
import { formatDate, formatDuration } from '../../lib/format';

const isMobile = () => window.matchMedia('(max-width: 767px)').matches;

function gridCols(showAlbum, showAdded) {
  if (showAlbum && showAdded) return 'md:grid-cols-[2rem_minmax(0,4fr)_minmax(0,3fr)_minmax(0,2fr)_7.5rem]';
  if (showAlbum) return 'md:grid-cols-[2rem_minmax(0,4fr)_minmax(0,3fr)_7.5rem]';
  return 'md:grid-cols-[2rem_minmax(0,1fr)_7.5rem]';
}

export function TrackRow({ track, index, addedAt, cols, showAlbum, showAdded, onPlay, onRemove, playlistId }) {
  const { isCurrent, isPlaying, toggle } = usePlayer();
  const current = isCurrent(track._id);
  const handlePlay = () => (current ? toggle() : onPlay());

  return (
    <div
      onDoubleClick={handlePlay}
      onClick={() => isMobile() && handlePlay()}
      className={`group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-md px-2 py-2 transition-colors hover:bg-white/[0.07] md:px-4 ${cols} ${current ? 'bg-white/[0.04]' : ''}`}
    >
      <div className="hidden w-4 justify-self-center text-center tabular-nums text-muted md:block">
        <span className="group-hover:hidden">
          {current && isPlaying ? (
            <span className="eq"><span /><span /><span /></span>
          ) : (
            <span className={current ? 'text-brand' : ''}>{index + 1}</span>
          )}
        </span>
        <button onClick={handlePlay} aria-label={current && isPlaying ? 'Pause' : `Play ${track.title}`} className="hidden text-white group-hover:block">
          {current && isPlaying ? <Pause className="size-4 fill-current" /> : <Play className="size-4 fill-current" />}
        </button>
      </div>

      <div className="flex min-w-0 items-center gap-3">
        <Cover colors={track.colors} className="size-10" rounded="rounded" />
        <div className="min-w-0">
          <p className={`truncate font-medium ${current ? 'text-brand' : 'text-white'}`}>{track.title}</p>
          <p className="truncate text-sm text-muted">
            <Link
              to={`/search?q=${encodeURIComponent(track.artist)}`}
              onClick={(e) => e.stopPropagation()}
              className="hover:text-white hover:underline"
            >
              {track.artist}
            </Link>
            <span className="md:hidden"> · {track.genre}</span>
          </p>
        </div>
      </div>

      {showAlbum && <p className="hidden truncate text-sm text-muted md:block">{track.album}</p>}
      {showAdded && <p className="hidden truncate text-sm text-muted md:block">{addedAt ? formatDate(addedAt) : '—'}</p>}

      <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
        <LikeButton track={track} className="md:opacity-0 md:group-hover:opacity-100 md:aria-pressed:opacity-100" />
        <span className="hidden w-11 text-right text-sm tabular-nums text-muted sm:block">{formatDuration(track.duration)}</span>
        <TrackMenu track={track} onRemove={onRemove} excludePlaylistId={playlistId} className="md:opacity-0 md:group-hover:opacity-100" />
      </div>
    </div>
  );
}

// Reusable track table. Accepts plain tracks or { track, addedAt } items.
// Props control which columns are shown (conditional rendering).
export default function TrackList({ items, context, showAlbum = true, showAdded = false, showHeader = true, onRemove, playlistId }) {
  const { playTracks } = usePlayer();
  const rows = items.map((it) => (it.track ? it : { track: it }));
  const tracks = rows.map((r) => r.track);
  const cols = gridCols(showAlbum, showAdded);

  return (
    <div role="table" aria-label="Tracks">
      {showHeader && (
        <div className={`mb-2 hidden items-center gap-4 border-b border-white/10 px-4 pb-2 text-xs font-medium uppercase tracking-wider text-muted md:grid ${cols}`}>
          <span className="text-center">#</span>
          <span>Title</span>
          {showAlbum && <span>Album</span>}
          {showAdded && <span>Date added</span>}
          <span className="flex justify-end pr-10"><Clock3 className="size-4" aria-label="Duration" /></span>
        </div>
      )}
      {rows.map((r, i) => (
        <TrackRow
          key={`${r.track._id}-${i}`}
          track={r.track}
          index={i}
          addedAt={r.addedAt}
          cols={cols}
          showAlbum={showAlbum}
          showAdded={showAdded}
          onRemove={onRemove}
          playlistId={playlistId}
          onPlay={() => playTracks(tracks, i, context)}
        />
      ))}
    </div>
  );
}
