import { useNavigate } from 'react-router-dom';
import { MoreHorizontal, ListPlus, Plus, User, Trash2, ThumbsDown, ListMusic } from 'lucide-react';
import Dropdown, { MenuItem, MenuLabel, MenuDivider } from '../ui/Dropdown';
import { useLibrary } from '../../context/LibraryContext';
import { usePlayer } from '../../context/PlayerContext';
import { useToast } from '../../context/ToastContext';
import { playlistApi } from '../../api/services';

// "..." menu on every track: queue, add to playlist, go to artist, remove
export default function TrackMenu({ track, onRemove, excludePlaylistId, className = '' }) {
  const { playlists, addToPlaylist, refreshPlaylists, setFeedback } = useLibrary();
  const { addToQueue } = usePlayer();
  const toast = useToast();
  const navigate = useNavigate();

  const createWithTrack = async (close) => {
    close();
    try {
      const res = await playlistApi.create({ name: `${track.title} Radio`, trackIds: [track._id] });
      toast.success(res.message);
      refreshPlaylists();
      navigate(`/playlist/${res.data._id}`);
    } catch (e) {
      toast.error(e.message);
    }
  };

  return (
    <Dropdown
      width="w-64"
      trigger={({ toggle, open }) => (
        <button
          onClick={toggle}
          aria-label={`More options for ${track.title}`}
          className={`rounded-full p-1.5 text-muted transition hover:text-white ${open ? 'text-white opacity-100' : ''} ${className}`}
        >
          <MoreHorizontal className="size-5" />
        </button>
      )}
    >
      {({ close }) => (
        <>
          <MenuItem icon={ListPlus} onClick={() => { addToQueue(track); toast.success('Added to queue'); close(); }}>Add to queue</MenuItem>
          <MenuItem icon={User} onClick={() => { navigate(`/search?q=${encodeURIComponent(track.artist)}`); close(); }}>Go to artist</MenuItem>
          <MenuItem icon={ThumbsDown} onClick={() => { setFeedback(track._id, 'less'); close(); }}>Show less like this</MenuItem>
          {onRemove && (
            <MenuItem icon={Trash2} danger onClick={() => { onRemove(track); close(); }}>Remove from this playlist</MenuItem>
          )}
          <MenuDivider />
          <MenuLabel>Add to playlist</MenuLabel>
          <MenuItem icon={Plus} onClick={() => createWithTrack(close)}>New playlist</MenuItem>
          {playlists
            .filter((p) => p._id !== excludePlaylistId)
            .map((p) => (
              <MenuItem key={p._id} icon={ListMusic} onClick={() => { addToPlaylist(p._id, track); close(); }}>
                {p.name}
              </MenuItem>
            ))}
        </>
      )}
    </Dropdown>
  );
}
