import { Link } from 'react-router-dom';
import { Check, EyeOff, Pin, Folder } from 'lucide-react';
import Cover from '../ui/Cover';
import PlayButton from '../ui/PlayButton';
import { TagPill } from '../ui/Chip';
import { formatLong, plural, formatDate } from '../../lib/format';

function SelectBox({ checked }) {
  return (
    <span className={`flex size-6 items-center justify-center rounded-full border-2 transition ${checked ? 'border-brand bg-brand text-black' : 'border-white/70 bg-black/40'}`}>
      {checked && <Check className="size-3.5 stroke-[3]" />}
    </span>
  );
}

// One playlist in the Smart Library - grid card or list row, selectable for bulk actions
export default function PlaylistTile({ playlist: p, view, selectMode, selected, onToggle, onPlay, playing }) {
  const handleClick = (e) => {
    if (selectMode) {
      e.preventDefault();
      onToggle(p._id);
    }
  };

  const badges = (
    <>
      {p.isPinned && <Pin className="size-3.5 shrink-0 rotate-45 fill-brand text-brand" aria-label="Pinned" />}
      {p.excludedFromTaste && (
        <span title="Excluded from your taste profile" className="inline-flex items-center gap-1 rounded-full bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold text-muted">
          <EyeOff className="size-3" /> Not in taste
        </span>
      )}
    </>
  );

  if (view === 'list') {
    return (
      <Link
        to={`/playlist/${p._id}`}
        onClick={handleClick}
        aria-pressed={selectMode ? selected : undefined}
        className={`group grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-md p-2 transition-colors md:grid-cols-[auto_minmax(0,2fr)_minmax(0,1.2fr)_minmax(0,1fr)_6rem] ${selected ? 'bg-brand/10 ring-1 ring-brand/40' : 'hover:bg-white/[0.06]'}`}
      >
        <div className="relative">
          <Cover colors={p.colors} mosaic={p.coverColors} className="size-12" />
          {selectMode && <span className="absolute -left-1 -top-1"><SelectBox checked={selected} /></span>}
        </div>
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 truncate font-medium">{p.name} {badges}</p>
          <p className="truncate text-sm text-muted">{plural(p.trackCount, 'song')} · {formatLong(p.totalDuration)}</p>
        </div>
        <div className="hidden flex-wrap gap-1 md:flex">
          {p.tags.map((t) => <TagPill key={t._id} tag={t} />)}
        </div>
        <p className="hidden truncate text-sm text-muted md:block">
          {p.folder ? <span className="inline-flex items-center gap-1"><Folder className="size-3.5" />{p.folder.name}</span> : '—'}
        </p>
        <div className="flex items-center justify-end gap-2">
          <span className="hidden text-xs text-faint lg:inline">{formatDate(p.createdAt)}</span>
          {!selectMode && (
            <span className="opacity-0 transition group-hover:opacity-100 max-md:opacity-100">
              <PlayButton size="sm" playing={playing} onClick={() => onPlay(p._id)} />
            </span>
          )}
        </div>
      </Link>
    );
  }

  return (
    <Link
      to={`/playlist/${p._id}`}
      onClick={handleClick}
      aria-pressed={selectMode ? selected : undefined}
      className={`group relative block rounded-lg p-3 transition-colors ${selected ? 'bg-brand/10 ring-1 ring-brand/50' : 'hover:bg-white/[0.07]'}`}
    >
      <div className="relative">
        <Cover colors={p.colors} mosaic={p.coverColors} className="aspect-square w-full" iconClass="size-1/3" />
        {selectMode ? (
          <span className="absolute left-2 top-2"><SelectBox checked={selected} /></span>
        ) : (
          <div className={`absolute bottom-2 right-2 transition-all ${playing ? 'opacity-100' : 'translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 max-md:translate-y-0 max-md:opacity-100'}`}>
            <PlayButton playing={playing} onClick={() => onPlay(p._id)} />
          </div>
        )}
      </div>
      <p className="mt-3 flex items-center gap-1.5 truncate font-bold tracking-tight">{p.isPinned && <Pin className="size-3.5 shrink-0 rotate-45 fill-brand text-brand" />}<span className="truncate">{p.name}</span></p>
      <p className="mt-0.5 truncate text-sm text-muted">{plural(p.trackCount, 'song')}{p.folder ? ` · ${p.folder.name}` : ''}</p>
      {(p.tags.length > 0 || p.excludedFromTaste) && (
        <div className="mt-2 flex flex-wrap gap-1">
          {p.excludedFromTaste && (
            <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold text-muted"><EyeOff className="size-3" /> Not in taste</span>
          )}
          {p.tags.slice(0, 3).map((t) => <TagPill key={t._id} tag={t} />)}
        </div>
      )}
    </Link>
  );
}
