import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, FolderPlus, Tags, Sparkles, Folder, LibraryBig, Pencil, Trash2 } from 'lucide-react';
import PageHero from '../components/ui/PageHero';
import Button from '../components/ui/Button';
import Chip from '../components/ui/Chip';
import EmptyState from '../components/ui/EmptyState';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import { CardGridSkeleton } from '../components/ui/Skeleton';
import SmartFilterBar from '../components/library/SmartFilterBar';
import BulkActionToolbar from '../components/library/BulkActionToolbar';
import PlaylistTile from '../components/library/PlaylistTile';
import PlaylistFormModal from '../components/library/PlaylistFormModal';
import FolderFormModal from '../components/library/FolderFormModal';
import TagManagerModal from '../components/library/TagManagerModal';
import { useLibrary } from '../context/LibraryContext';
import { useToast } from '../context/ToastContext';
import useDebounce from '../hooks/useDebounce';
import usePlayPlaylist from '../hooks/usePlayPlaylist';
import { folderApi, playlistApi } from '../api/services';

// Smart Library Manager (the proposed enhancement):
// folders + smart folders, tag filters, search, sort, grid/list, multi-select bulk actions.
export default function Library() {
  const { folders, tags, likedCount, refreshAll } = useLibrary();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const folderId = params.get('folder') || '';
  const tagId = params.get('tag') || '';
  const [query, setQuery] = useState('');
  const q = useDebounce(query, 300);
  const [sort, setSort] = useState('recent');
  const [view, setView] = useState(() => localStorage.getItem('sonora_view') || 'grid');
  const [selectMode, setSelectMode] = useState(false);
  const [selected, setSelected] = useState([]);
  const [items, setItems] = useState(null);
  const [reload, setReload] = useState(0);
  const [modal, setModal] = useState(null);
  const { play, isPlayingPlaylist } = usePlayPlaylist();

  const activeFolder = folders.find((f) => f._id === folderId);

  // Fetch from the API whenever a filter changes (server-side filtering & sorting)
  useEffect(() => {
    let cancelled = false;
    const req = activeFolder?.isSmart
      ? folderApi.get(folderId, { sort }).then((r) => r.data.playlists)
      : playlistApi.list({ q, tag: tagId || undefined, folder: folderId || undefined, sort }).then((r) => r.data);
    req
      .then((data) => {
        if (cancelled) return;
        setItems(activeFolder?.isSmart && q ? data.filter((p) => p.name.toLowerCase().includes(q.toLowerCase())) : data);
      })
      .catch((e) => toast.error(e.message));
    return () => { cancelled = true; };
  }, [q, tagId, folderId, sort, reload, activeFolder?.isSmart, toast]);

  useEffect(() => localStorage.setItem('sonora_view', view), [view]);

  const setFilter = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
    setSelected([]);
  };

  const toggle = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const afterBulk = () => {
    setSelected([]);
    setReload((n) => n + 1);
    refreshAll();
  };

  const deleteFolder = async () => {
    try {
      const res = await folderApi.remove(activeFolder._id);
      toast.success(res.message);
      setFilter('folder', '');
      refreshAll();
    } catch (e) {
      toast.error(e.message);
    }
    setModal(null);
  };

  return (
    <div>
      <PageHero color="#2d3b6b">
        <p className="flex items-center gap-1.5 text-sm font-bold"><Sparkles className="size-4 text-brand" /> Smart Library</p>
        <h1 className="mt-1 text-4xl font-extrabold tracking-tighter md:text-6xl">Your Library</h1>
        <p className="mt-3 text-sm text-white/80">{folders.length} folders · {tags.length} tags · {likedCount} liked songs</p>
        <div className="mt-6 flex flex-wrap gap-2">
          <Button variant="white" icon={Plus} onClick={() => setModal('playlist')}>New playlist</Button>
          <Button variant="outline" icon={FolderPlus} onClick={() => setModal('folder')}>New folder</Button>
          <Button variant="outline" icon={Tags} onClick={() => setModal('tags')}>Manage tags</Button>
        </div>
      </PageHero>

      <div className="space-y-4 px-4 md:px-6">
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          <Chip active={!folderId} onClick={() => setFilter('folder', '')}>All playlists</Chip>
          <Chip active={folderId === 'none'} onClick={() => setFilter('folder', 'none')}>Not in a folder</Chip>
          {folders.map((f) => (
            <Chip key={f._id} active={folderId === f._id} onClick={() => setFilter('folder', f._id)}>
              {f.isSmart ? <Sparkles className="size-3.5 text-brand" /> : <Folder className="size-3.5" />} {f.name} · {f.playlistCount}
            </Chip>
          ))}
        </div>
        {!activeFolder?.isSmart && (
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
            <Chip active={!tagId} onClick={() => setFilter('tag', '')}>Any tag</Chip>
            {tags.map((t) => (
              <Chip key={t._id} dot={t.color} active={tagId === t._id} onClick={() => setFilter('tag', tagId === t._id ? '' : t._id)}>#{t.name}</Chip>
            ))}
          </div>
        )}

        {activeFolder && (
          <div className="flex items-center justify-between rounded-lg bg-white/[0.05] px-4 py-3 text-sm">
            <span>
              {activeFolder.isSmart
                ? <>Smart folder: shows every playlist tagged <b>#{activeFolder.rule?.tag?.name}</b>, automatically.</>
                : <>Folder <b>{activeFolder.name}</b>. Use <b>Select → Move</b> to add playlists.</>}
            </span>
            <span className="flex gap-1">
              <button onClick={() => setModal('editFolder')} aria-label="Edit folder" className="rounded-full p-2 text-muted hover:bg-white/10 hover:text-white"><Pencil className="size-4" /></button>
              <button onClick={() => setModal('deleteFolder')} aria-label="Delete folder" className="rounded-full p-2 text-muted hover:bg-white/10 hover:text-danger"><Trash2 className="size-4" /></button>
            </span>
          </div>
        )}

        <SmartFilterBar
          query={query} onQuery={setQuery}
          sort={sort} onSort={setSort}
          view={view} onView={setView}
          selectMode={selectMode}
          onSelectMode={(on) => { setSelectMode(on); setSelected([]); }}
        />

        {selectMode && items?.length > 0 && (
          <div className="flex items-center gap-3 text-sm text-muted">
            <button className="font-bold text-white hover:underline" onClick={() => setSelected(items.map((p) => p._id))}>Select all ({items.length})</button>
            {selected.length > 0 && <button className="hover:underline" onClick={() => setSelected([])}>Clear</button>}
          </div>
        )}

        {!items ? (
          <CardGridSkeleton count={10} />
        ) : items.length === 0 ? (
          <EmptyState
            icon={LibraryBig}
            title="No playlists here"
            message={query || tagId || folderId ? 'Try a different filter or search.' : 'Create your first playlist to get started.'}
            action={<Button variant="white" icon={Plus} onClick={() => setModal('playlist')}>New playlist</Button>}
          />
        ) : (
          <div className={view === 'grid' ? '-mx-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6' : 'space-y-1'}>
            {items.map((p) => (
              <PlaylistTile
                key={p._id}
                playlist={p}
                view={view}
                selectMode={selectMode}
                selected={selected.includes(p._id)}
                onToggle={toggle}
                onPlay={play}
                playing={isPlayingPlaylist(p._id)}
              />
            ))}
          </div>
        )}
      </div>

      <BulkActionToolbar selected={selected} onClear={() => setSelected([])} onDone={afterBulk} />
      <PlaylistFormModal open={modal === 'playlist'} onClose={() => setModal(null)} onSaved={() => setReload((n) => n + 1)} />
      <FolderFormModal open={modal === 'folder'} onClose={() => setModal(null)} />
      <FolderFormModal open={modal === 'editFolder'} folder={activeFolder} onClose={() => setModal(null)} onSaved={() => setReload((n) => n + 1)} />
      <TagManagerModal open={modal === 'tags'} onClose={() => { setModal(null); setReload((n) => n + 1); }} />
      <ConfirmDialog
        open={modal === 'deleteFolder'}
        onClose={() => setModal(null)}
        onConfirm={deleteFolder}
        title={`Delete "${activeFolder?.name}"?`}
        message="The folder is removed. Your playlists stay in your library."
      />
    </div>
  );
}
