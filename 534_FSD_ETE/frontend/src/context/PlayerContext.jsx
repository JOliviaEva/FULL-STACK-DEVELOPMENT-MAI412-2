import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { trackApi } from '../api/services';
import { synth } from '../lib/synth';

const PlayerContext = createContext(null);

// Global player: queue, play / pause, next / previous, shuffle, repeat, seek, volume.
// Every new track start is logged to the backend (POST /tracks/:id/play) for analytics.
export function PlayerProvider({ children }) {
  const [queue, setQueue] = useState([]);
  const [index, setIndex] = useState(-1);
  const [playId, setPlayId] = useState(0); // bumps on every new start, even for the same track
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [volume, setVolume] = useState(() => Number(localStorage.getItem('sonora_volume') ?? 0.7));
  const [muted, setMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState('off'); // off | all | one
  const [context, setContext] = useState({ type: 'other', id: null, name: '' });
  const [queueOpen, setQueueOpen] = useState(false);

  const current = queue[index] || null;
  const stateRef = useRef({});
  stateRef.current = { queue, index, shuffle, repeat, progress };

  const start = (i) => {
    setIndex(i);
    setProgress(0);
    setIsPlaying(true);
    setPlayId((n) => n + 1);
  };

  const playTracks = useCallback((tracks, startIndex = 0, ctx = { type: 'other' }) => {
    if (!tracks?.length) return;
    setQueue(tracks);
    setContext({ type: 'other', id: null, name: '', ...ctx });
    start(startIndex);
  }, []);

  const next = useCallback((auto = false) => {
    const { queue: q, index: i, shuffle: sh, repeat: rep } = stateRef.current;
    if (!q.length) return;
    if (auto && rep === 'one') return start(i);
    if (sh && q.length > 1) {
      let r = i;
      while (r === i) r = Math.floor(Math.random() * q.length);
      return start(r);
    }
    if (i + 1 < q.length) return start(i + 1);
    if (rep === 'all' || !auto) return start(0);
    setIsPlaying(false);
    setProgress(0);
  }, []);

  const prev = useCallback(() => {
    const { index: i, progress: p } = stateRef.current;
    if (p > 3 || i <= 0) {
      setProgress(0);
      return;
    }
    start(i - 1);
  }, []);

  const toggle = useCallback(() => {
    if (!stateRef.current.queue.length) return;
    setIsPlaying((p) => !p);
  }, []);

  const addToQueue = useCallback((track) => {
    setQueue((q) => {
      if (!q.length) return [track];
      const copy = [...q];
      copy.splice(stateRef.current.index + 1, 0, track);
      return copy;
    });
    setIndex((i) => (i < 0 ? 0 : i));
  }, []);

  const removeFromQueue = useCallback((pos) => {
    setQueue((q) => q.filter((_, i) => i !== pos));
    setIndex((i) => (pos < i ? i - 1 : i));
  }, []);

  // New track started -> start audio + log the play
  useEffect(() => {
    if (!current || playId === 0) return;
    synth.play(current);
    trackApi.play(current._id, { contextType: context.type, contextId: context.id }).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playId]);

  // Pause / resume audio
  useEffect(() => {
    if (playId === 0) return;
    if (isPlaying) synth.resume();
    else synth.pause();
  }, [isPlaying, playId]);

  // Progress ticker
  useEffect(() => {
    if (!isPlaying || !current) return undefined;
    const id = setInterval(() => setProgress((p) => p + 0.25), 250);
    return () => clearInterval(id);
  }, [isPlaying, current]);

  // Auto-advance at the end of a track
  useEffect(() => {
    if (current && progress >= current.duration) next(true);
  }, [progress, current, next]);

  useEffect(() => {
    synth.setVolume(muted ? 0 : volume);
    localStorage.setItem('sonora_volume', String(volume));
  }, [volume, muted]);

  // Space bar = play / pause (unless typing in a field)
  useEffect(() => {
    const onKey = (e) => {
      if (e.code !== 'Space' || e.target.closest('input, textarea, select, button, [contenteditable]')) return;
      e.preventDefault();
      toggle();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toggle]);

  // Stop audio when leaving the app (logout)
  useEffect(() => () => synth.stop(), []);

  const value = {
    queue, index, current, isPlaying, progress, volume, muted, shuffle, repeat, context, queueOpen,
    playTracks, toggle, next: () => next(false), prev, addToQueue, removeFromQueue,
    seek: (s) => setProgress(Math.max(0, Math.min(s, current?.duration || 0))),
    setVolume: (v) => { setVolume(v); setMuted(false); },
    toggleMute: () => setMuted((m) => !m),
    toggleShuffle: () => setShuffle((s) => !s),
    cycleRepeat: () => setRepeat((r) => (r === 'off' ? 'all' : r === 'all' ? 'one' : 'off')),
    setQueueOpen,
    jumpTo: (i) => start(i),
    isCurrent: (trackId, ctxId) => current?._id === trackId && (ctxId === undefined || context.id === ctxId),
  };

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}

export const usePlayer = () => useContext(PlayerContext);
