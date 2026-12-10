import { useMemo, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Home, Search, Library, BarChart3, Plus, Pin, Volume2, FolderPlus, ListPlus, Sparkles, ArrowRight } from 'lucide-react';
import Logo from '../ui/Logo';
import Cover from '../ui/Cover';
import Chip from '../ui/Chip';
import Dropdown, { MenuItem } from '../ui/Dropdown';
import PlaylistFormModal from '../library/PlaylistFormModal';
import FolderFormModal from '../library/FolderFormModal';
import { useLibrary } from '../../context/LibraryContext';
import { usePlayer } from '../../context/PlayerContext';
import { plural } from '../../lib/format';

const NAV = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/search', label: 'Search', icon: Search },
  { to: '/library', label: 'Smart Library', icon: Library },
  { to: '/dashboard', label: 'Dashboard', icon: BarChart3 },
];

function LibraryItem({ to, title, meta, cover, pinned, playing }) {
  const { pathname } = useLocation();
  const active = pathname === to;
  return (
    <Link to={to} className={`flex items-center gap-3 rounded-md p-2 transition-colors ${active ? 'bg-white/10' : 'hover:bg-white/[0.06]'}`}>
      {cover}
      <div className="min-w-0 flex-1">
        <p className={`truncate font-medium ${playing ? 'text-brand' : ''}`}>{title}</p>
        <p className="flex items-center gap-1 truncate text-sm text-muted">
          {pinned && <Pin className="size-3 shrink-0 rotate-45 fill-brand text-brand" />}
          {meta}
        </p>
      </div>
      {playing && <Volume2 className="size-4 shrink-0 text-brand" />}
    </Link>
  );
}

export default function Sidebar() {
  const { playlists, folders, likedCount } = useLibrary();
  const { context, isPlaying } = usePlayer();
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [modal, setModal] = useState(null);

  const visiblePlaylists = useMemo(
    () => playlists.filter((p) => (filter !== 'pinned' || p.isPinned) && p.name.toLowerCase().includes(query.toLowerCase())),
    [playlists, filter, query]
  );
  const visibleFolders = folders.filter((f) => f.name.toLowerCase().includes(query.toLowerCase()));

  return (
    <aside className="hidden w-[300px] shrink-0 flex-col gap-2 md:flex lg:w-[330px]">
      <nav className="rounded-lg bg-surface px-3 py-4" aria-label="Main">
        <Link to="/" className="mb-4 block px-3"><Logo /></Link>
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => `flex items-center gap-4 rounded-md px-3 py-2.5 font-bold transition-colors ${isActive ? 'text-white' : 'text-muted hover:text-white'}`}
          >
            {({ isActive }) => (
              <>
                <Icon className={`size-6 ${isActive ? 'stroke-[2.5]' : ''}`} />
                {label}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="flex min-h-0 flex-1 flex-col rounded-lg bg-surface">
        <div className="flex items-center justify-between px-5 pb-2 pt-4">
          <Link to="/library" className="flex items-center gap-3 font-bold text-muted transition-colors hover:text-white">
            <Library className="size-6" /> Your Library
          </Link>
          <Dropdown
            width="w-52"
            trigger={({ toggle }) => (
              <button onClick={toggle} aria-label="Create" title="Create playlist or folder" className="rounded-full p-2 text-muted transition hover:bg-white/10 hover:text-white">
                <Plus className="size-5" />
              </button>
            )}
          >
            {({ close }) => (
              <>
                <MenuItem icon={ListPlus} onClick={() => { setModal('playlist'); close(); }}>New playlist</MenuItem>
                <MenuItem icon={FolderPlus} onClick={() => { setModal('folder'); close(); }}>New folder</MenuItem>
              </>
            )}
          </Dropdown>
        </div>

        <div className="flex gap-2 overflow-x-auto px-4 py-2 scrollbar-none">
          {['all', 'playlists', 'folders', 'pinned'].map((f) => (
            <Chip key={f} active={filter === f} onClick={() => setFilter(filter === f ? 'all' : f)} className="capitalize">
              {f === 'all' ? 'All' : f}
            </Chip>
          ))}
        </div>

        <div className="px-4 pb-1 pt-1">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-faint" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search in Your Library"
              aria-label="Search in your library"
              className="w-full rounded-md bg-white/[0.07] py-2 pl-8 pr-3 text-sm outline-none placeholder:text-faint focus:bg-white/10 focus:ring-1 focus:ring-white/30"
            />
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-2">
          {filter !== 'folders' && filter !== 'pinned' && 'liked songs'.includes(query.toLowerCase()) && (
            <LibraryItem
              to="/liked"
              title="Liked Songs"
              meta={`Playlist · ${plural(likedCount, 'song')}`}
              cover={<Cover icon="heart" colors={['#450af5', '#8e8ee5']} className="size-12" iconClass="size-5" />}
              playing={isPlaying && context.type === 'liked'}
            />
          )}

          {(filter === 'all' || filter === 'folders') &&
            visibleFolders.map((f) => (
              <LibraryItem
                key={f._id}
                to={`/folder/${f._id}`}
                title={f.name}
                meta={f.isSmart ? `Smart folder · #${f.rule?.tag?.name}` : `Folder · ${plural(f.playlistCount, 'playlist')}`}
                cover={<Cover icon={f.isSmart ? 'smart' : 'folder'} colors={[f.color, '#181818']} className="size-12" iconClass="size-5" />}
              />
            ))}

          {filter !== 'folders' &&
            visiblePlaylists.map((p) => (
              <LibraryItem
                key={p._id}
                to={`/playlist/${p._id}`}
                title={p.name}
                meta={`Playlist · ${plural(p.trackCount, 'song')}`}
                pinned={p.isPinned}
                playing={isPlaying && context.id === p._id}
                cover={<Cover colors={p.colors} mosaic={p.coverColors} className="size-12" iconClass="size-5" />}
              />
            ))}

          {query && visiblePlaylists.length === 0 && visibleFolders.length === 0 && (
            <p className="px-3 py-6 text-center text-sm text-muted">Nothing matches "{query}"</p>
          )}

          <Link to="/library" className="mx-2 mt-3 flex items-center gap-3 rounded-lg bg-gradient-to-br from-brand/20 to-transparent p-3 text-sm ring-1 ring-brand/20 transition hover:ring-brand/50">
            <Sparkles className="size-5 shrink-0 text-brand" />
            <span className="flex-1"><b>Smart Library</b><br /><span className="text-muted">Tags, smart folders, bulk actions</span></span>
            <ArrowRight className="size-4 text-muted" />
          </Link>
        </div>
      </div>

      <PlaylistFormModal open={modal === 'playlist'} onClose={() => setModal(null)} />
      <FolderFormModal open={modal === 'folder'} onClose={() => setModal(null)} />
    </aside>
  );
}
