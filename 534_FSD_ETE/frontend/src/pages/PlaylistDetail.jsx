import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Pencil, Trash2, Pin, EyeOff, Eye, Plus, Music2 } from 'lucide-react';
import PageHero from '../components/ui/PageHero';
import Cover from '../components/ui/Cover';
import PlayButton from '../components/ui/PlayButton';
import { TagPill } from '../components/ui/Chip';
import Button from '../components/ui/Button';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import EmptyState from '../components/ui/EmptyState';
import { RowSkeleton } from '../components/ui/Skeleton';
import TrackList from '../components/music/TrackList';
import PlaylistFormModal from '../components/library/PlaylistFormModal';
import { useLibrary } from '../context/LibraryContext';
import { usePlayer } from '../context/PlayerContext';
import { useToast } from '../context/ToastContext';
import useDebounce from '../hooks/useDebounce';
import { playlistApi, trackApi } from '../api/services';
import { formatLong, plural, formatDuration } from '../lib/format';

export default function PlaylistDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { refreshPlaylists } = useLibrary();
  const { playTracks, context, isPlaying, toggle } = usePlayer();
  const [playlist, setPlaylist] = useState(null);
  const [error, setError] = useState('');
  const [modal, setModal] = useState(null);
  const [find, setFind] = useState('');
  const q = useDebounce(find);
  const [found, setFound] = useState([]);

  const load = useCallback(() => {
    playlistApi.get(id).then((r) => setPlaylist(r.data)).catch((e) => setError(e.message));
  }, [id]);

  useEffect(() => { setPlaylist(null); setError(''); load(); }, [load]);

  useEffect(() => {
    if (!q.trim()) return setFound([]);
    trackApi.list({ q, limit: 6 }).then((r) => setFound(r.data.items)).catch(() => {});
  }, [q]);

  if (error) return <div className="pt-20"><EmptyState icon={Music2} title="Playlist not found" message={error} action={<Button onClick={() => navigate('/library')}>Back to library</Button>} /></div>;
  if (!playlist) return <div className="px-6 pt-24"><RowSkeleton count={8} /></div>;

  const tracks = playlist.tracks.map((t) => t.track);
  const isThis = context.type === 'playlist' && context.id === playlist._id;

  const playAll = () => {
    if (isThis) return toggle();
    if (!tracks.length) return toast.info('Add some songs first');
    playTracks(tracks, 0, { type: 'playlist', id: playlist._id, name: playlist.name });
  };

  const patch = async (body) => {
    try {
      const res = await playlistApi.patch(playlist._id, body);
      setPlaylist((p) => ({ ...p, ...body }));
      toast.success(res.message);
      refreshPlaylists();
    } catch (e) { toast.error(e.message); }
  };

  const addTrack = async (track) => {
    try {
      const res = await playlistApi.addTrack(playlist._id, track._id);
      toast.success(res.message);
      load();
      refreshPlaylists();
    } catch (e) { toast.error(e.message); }
  };

  const removeTrack = async (track) => {
    try {
      const res = await playlistApi.removeTrack(playlist._id, track._id);
      setPlaylist((p) => ({ ...p, tracks: p.tracks.filter((t) => t.track._id !== track._id) }));
      toast.success(res.message);
      refreshPlaylists();
    } catch (e) { toast.error(e.message); }
  };

  const remove = async () => {
    try {
      const res = await playlistApi.remove(playlist._id);
      toast.success(res.message);
      refreshPlaylists();
      navigate('/library');
    } catch (e) { toast.error(e.message); }
  };

  const total = playlist.tracks.reduce((s, t) => s + t.track.duration, 0);

  return (
    <div>
      <PageHero color={playlist.colors[0]}>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end">
          <Cover colors={playlist.colors} mosaic={tracks.slice(0, 4).map((t) => t.colors)} className="size-44 shadow-2xl md:size-56" iconClass="size-16" />
          <div className="min-w-0">
            <p className="text-sm font-bold">Playlist {playlist.folder && <span className="font-normal text-white/70">· in {playlist.folder.name}</span>}</p>
            <h1 className="mt-1 break-words text-4xl font-extrabold tracking-tighter md:text-6xl">{playlist.name}</h1>
            {playlist.description && <p className="mt-3 text-sm text-white/75">{playlist.description}</p>}
            <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-white/80">
              <span>{plural(tracks.length, 'song')}, {formatLong(total)}</span>
              {playlist.tags.map((t) => <TagPill key={t._id} tag={t} />)}
            </div>
          </div>
        </div>
      </PageHero>

      <div className="px-4 md:px-6">
        <div className="flex flex-wrap items-center gap-3 py-4">
          <PlayButton size="lg" playing={isThis && isPlaying} onClick={playAll} />
          <Button variant="ghost" size="sm" icon={Pin} onClick={() => patch({ isPinned: !playlist.isPinned })} className={playlist.isPinned ? '!text-brand' : ''}>
            {playlist.isPinned ? 'Pinned' : 'Pin'}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            icon={playlist.excludedFromTaste ? EyeOff : Eye}
            onClick={() => patch({ excludedFromTaste: !playlist.excludedFromTaste })}
            title="Excluded playlists don't affect your recommendations"
          >
            {playlist.excludedFromTaste ? 'Excluded from taste profile' : 'Counts toward taste profile'}
          </Button>
          <Button variant="ghost" size="sm" icon={Pencil} onClick={() => setModal('edit')}>Edit</Button>
          <Button variant="ghost" size="sm" icon={Trash2} onClick={() => setModal('delete')}>Delete</Button>
        </div>

        {tracks.length === 0 ? (
          <p className="py-6 text-sm text-muted">This playlist is empty. Find songs below to add.</p>
        ) : (
          <TrackList items={playlist.tracks} showAdded context={{ type: 'playlist', id: playlist._id, name: playlist.name }} onRemove={removeTrack} playlistId={playlist._id} />
        )}

        <section className="mt-10 border-t border-white/10 pt-6">
          <h2 className="text-xl font-bold">Let's find something for your playlist</h2>
          <input
            value={find}
            onChange={(e) => setFind(e.target.value)}
            placeholder="Search for songs"
            aria-label="Search songs to add"
            className="mt-4 h-10 w-full max-w-md rounded-md bg-white/[0.08] px-4 text-sm outline-none focus:ring-1 focus:ring-white/40"
          />
          <div className="mt-3 space-y-1">
            {found.map((t) => (
              <div key={t._id} className="flex items-center gap-3 rounded-md p-2 hover:bg-white/[0.06]">
                <Cover colors={t.colors} className="size-10" rounded="rounded" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{t.title}</p>
                  <p className="truncate text-xs text-muted">{t.artist} · {formatDuration(t.duration)}</p>
                </div>
                <Button variant="outline" size="sm" icon={Plus} onClick={() => addTrack(t)}>Add</Button>
              </div>
            ))}
          </div>
        </section>
      </div>

      <PlaylistFormModal open={modal === 'edit'} playlist={playlist} onClose={() => setModal(null)} onSaved={load} />
      <ConfirmDialog open={modal === 'delete'} onClose={() => setModal(null)} onConfirm={remove} title={`Delete "${playlist.name}"?`} message="This will remove the playlist from your library." />
    </div>
  );
}
