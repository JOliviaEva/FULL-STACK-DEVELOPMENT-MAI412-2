import { useCallback } from 'react';
import { playlistApi } from '../api/services';
import { usePlayer } from '../context/PlayerContext';
import { useToast } from '../context/ToastContext';

// Loads a playlist's tracks from the API and starts playing it (or pauses if it's already playing)
export default function usePlayPlaylist() {
  const { playTracks, context, isPlaying, toggle } = usePlayer();
  const toast = useToast();

  const isPlayingPlaylist = useCallback((id) => isPlaying && context.type === 'playlist' && context.id === id, [isPlaying, context]);

  const play = useCallback(
    async (id) => {
      if (context.type === 'playlist' && context.id === id) return toggle();
      try {
        const res = await playlistApi.get(id);
        const tracks = res.data.tracks.map((t) => t.track);
        if (!tracks.length) return toast.info('This playlist is empty. Add some songs first');
        playTracks(tracks, 0, { type: 'playlist', id, name: res.data.name });
      } catch (e) {
        toast.error(e.message);
      }
    },
    [context, toggle, playTracks, toast]
  );

  return { play, isPlayingPlaylist };
}
