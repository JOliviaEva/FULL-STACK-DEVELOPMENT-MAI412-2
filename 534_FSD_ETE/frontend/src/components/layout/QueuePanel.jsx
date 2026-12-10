import { X, Trash2 } from 'lucide-react';
import Cover from '../ui/Cover';
import { usePlayer } from '../../context/PlayerContext';
import { formatDuration } from '../../lib/format';

function QueueRow({ track, active, onClick, onRemove }) {
  return (
    <div className="group flex items-center gap-3 rounded-md p-2 hover:bg-white/[0.07]">
      <button onClick={onClick} className="flex min-w-0 flex-1 items-center gap-3 text-left">
        <Cover colors={track.colors} className="size-11" rounded="rounded" />
        <div className="min-w-0">
          <p className={`truncate text-sm font-medium ${active ? 'text-brand' : ''}`}>{track.title}</p>
          <p className="truncate text-xs text-muted">{track.artist}</p>
        </div>
      </button>
      <span className="text-xs tabular-nums text-faint group-hover:hidden">{formatDuration(track.duration)}</span>
      {onRemove && (
        <button onClick={onRemove} aria-label={`Remove ${track.title} from queue`} className="hidden p-1 text-muted hover:text-white group-hover:block">
          <Trash2 className="size-4" />
        </button>
      )}
    </div>
  );
}

// Now playing + up next. Desktop: right column. Mobile: full-screen sheet.
export default function QueuePanel() {
  const { queue, index, current, jumpTo, removeFromQueue, setQueueOpen, context } = usePlayer();
  const upNext = queue.map((t, i) => ({ t, i })).slice(index + 1);

  return (
    <aside className="fixed inset-0 z-50 flex animate-fade-in flex-col bg-surface md:static md:z-auto md:w-[320px] md:shrink-0 md:rounded-lg">
      <div className="flex items-center justify-between px-4 py-4">
        <h2 className="text-base font-bold">Queue</h2>
        <button onClick={() => setQueueOpen(false)} aria-label="Close queue" className="rounded-full p-1.5 text-muted hover:bg-white/10 hover:text-white">
          <X className="size-5" />
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-6">
        {!current ? (
          <p className="px-3 py-10 text-center text-sm text-muted">Your queue is empty. Play something to fill it up.</p>
        ) : (
          <>
            <p className="px-2 pb-2 text-sm font-bold">Now playing</p>
            <QueueRow track={current} active onClick={() => {}} />
            <p className="px-2 pb-2 pt-5 text-sm font-bold">
              Next {context.name ? <span className="font-normal text-muted">from {context.name}</span> : 'up'}
            </p>
            {upNext.length === 0 && <p className="px-2 text-sm text-faint">Nothing queued after this track.</p>}
            {upNext.map(({ t, i }) => (
              <QueueRow key={`${t._id}-${i}`} track={t} onClick={() => jumpTo(i)} onRemove={() => removeFromQueue(i)} />
            ))}
          </>
        )}
      </div>
    </aside>
  );
}
