import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { feedbackApi, folderApi, playlistApi, tagApi } from '../api/services';
import { useToast } from './ToastContext';

const LibraryContext = createContext(null);

// Shared library state: playlists, folders, tags and feedback (likes / dislikes).
// Used by the sidebar, the Smart Library page and every track row.
export function LibraryProvider({ children }) {
  const toast = useToast();
  const [playlists, setPlaylists] = useState([]);
  const [folders, setFolders] = useState([]);
  const [tags, setTags] = useState([]);
  const [feedback, setFeedbackMap] = useState({}); // { trackId: 'like' | 'dislike' | 'less' }
  const [loaded, setLoaded] = useState(false);

  const refreshPlaylists = useCallback(() => playlistApi.list().then((r) => setPlaylists(r.data)), []);
  const refreshFolders = useCallback(() => folderApi.list().then((r) => setFolders(r.data)), []);
  const refreshTags = useCallback(() => tagApi.list().then((r) => setTags(r.data)), []);
  const refreshAll = useCallback(
    () => Promise.all([refreshPlaylists(), refreshFolders(), refreshTags()]),
    [refreshPlaylists, refreshFolders, refreshTags]
  );

  useEffect(() => {
    Promise.all([refreshAll(), feedbackApi.list().then((r) => setFeedbackMap(Object.fromEntries(r.data.map((f) => [f.track, f.type]))))])
      .catch((e) => toast.error(e.message))
      .finally(() => setLoaded(true));
  }, [refreshAll, toast]);

  // Optimistic update: change the UI first, roll back if the API fails
  const setFeedback = useCallback(
    async (trackId, type, { silent } = {}) => {
      const previous = feedback[trackId];
      setFeedbackMap((m) => {
        const next = { ...m };
        if (type) next[trackId] = type;
        else delete next[trackId];
        return next;
      });
      try {
        const res = type ? await feedbackApi.set(trackId, type) : await feedbackApi.remove(trackId);
        if (!silent) toast.success(res.message);
        return true;
      } catch (e) {
        setFeedbackMap((m) => ({ ...m, [trackId]: previous }));
        toast.error(e.message);
        return false;
      }
    },
    [feedback, toast]
  );

  const toggleLike = useCallback(
    (track) => setFeedback(track._id, feedback[track._id] === 'like' ? null : 'like'),
    [feedback, setFeedback]
  );

  const addToPlaylist = useCallback(
    async (playlistId, track) => {
      try {
        const res = await playlistApi.addTrack(playlistId, track._id);
        toast.success(res.message);
        refreshPlaylists();
        return true;
      } catch (e) {
        toast.error(e.message);
        return false;
      }
    },
    [toast, refreshPlaylists]
  );

  const likedCount = useMemo(() => Object.values(feedback).filter((t) => t === 'like').length, [feedback]);

  const value = {
    playlists, folders, tags, feedback, loaded, likedCount,
    refreshPlaylists, refreshFolders, refreshTags, refreshAll,
    setFeedback, toggleLike, addToPlaylist,
    isLiked: (id) => feedback[id] === 'like',
  };

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
}

export const useLibrary = () => useContext(LibraryContext);
