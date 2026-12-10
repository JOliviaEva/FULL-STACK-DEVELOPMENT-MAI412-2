import { useEffect, useState } from 'react';
import { ShortcutTile } from '../components/music/MediaCard';
import MediaCard from '../components/music/MediaCard';
import Section, { CardRow } from '../components/music/Section';
import RecommendationCard from '../components/music/RecommendationCard';
import Chip from '../components/ui/Chip';
import PageHero from '../components/ui/PageHero';
import { CardGridSkeleton } from '../components/ui/Skeleton';
import { useAuth } from '../context/AuthContext';
import { useLibrary } from '../context/LibraryContext';
import { usePlayer } from '../context/PlayerContext';
import { useToast } from '../context/ToastContext';
import usePlayPlaylist from '../hooks/usePlayPlaylist';
import { recApi, trackApi } from '../api/services';
import { greeting } from '../lib/format';

const MOODS = ['All', 'Chill', 'Focus', 'Energetic', 'Happy', 'Romantic', 'Sad'];

export default function Home() {
  const { user } = useAuth();
  const { playlists, setFeedback } = useLibrary();
  const { playTracks, isCurrent, isPlaying, toggle } = usePlayer();
  const toast = useToast();
  const { play, isPlayingPlaylist } = usePlayPlaylist();
  const [mood, setMood] = useState('All');
  const [recs, setRecs] = useState(null);
  const [trending, setTrending] = useState([]);

  // Re-fetch recommendations whenever the mood chip changes
  useEffect(() => {
    setRecs(null);
    recApi
      .list({ mood: mood === 'All' ? undefined : mood, limit: 12 })
      .then((r) => setRecs(r.data.items))
      .catch((e) => { toast.error(e.message); setRecs([]); });
  }, [mood, toast]);

  useEffect(() => {
    trackApi.list({ sort: 'popular', limit: 12 }).then((r) => setTrending(r.data.items)).catch(() => {});
  }, []);

  const playTrack = (list, i, ctx) => (isCurrent(list[i]._id) ? toggle() : playTracks(list, i, ctx));

  // "Not interested" removes the card instantly, with Undo
  const dismiss = async (track) => {
    setRecs((list) => list.filter((r) => r.track._id !== track._id));
    const ok = await setFeedback(track._id, 'dislike', { silent: true });
    if (ok) {
      toast.success("Got it. We won't recommend this again", {
        action: { label: 'Undo', onClick: () => setFeedback(track._id, null, { silent: true }).then(() => setMood((m) => m)) },
      });
    }
  };

  return (
    <div>
      <PageHero color="#1f4d3a">
        <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">{greeting()}, {user.name.split(' ')[0]}</h1>
        <div className="mt-6 grid grid-cols-2 gap-2 lg:grid-cols-4">
          <ShortcutTile title="Liked Songs" icon="heart" colors={['#450af5', '#8e8ee5']} to="/liked" />
          {playlists.slice(0, 7).map((p) => (
            <ShortcutTile key={p._id} title={p.name} colors={p.colors} mosaic={p.coverColors} to={`/playlist/${p._id}`} onPlay={() => play(p._id)} playing={isPlayingPlaylist(p._id)} />
          ))}
        </div>
      </PageHero>

      <div className="space-y-10 px-4 md:px-6">
        <Section title="Made for you" subtitle="Recommendations you can see the reasons for">
          <div className="mb-4 flex gap-2 overflow-x-auto scrollbar-none">
            {MOODS.map((m) => <Chip key={m} active={mood === m} onClick={() => setMood(m)}>{m}</Chip>)}
          </div>
          {!recs ? (
            <CardGridSkeleton count={6} />
          ) : recs.length === 0 ? (
            <p className="py-8 text-sm text-muted">No recommendations for this mood yet.</p>
          ) : (
            <div className="-mx-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
              {recs.map((item, i) => (
                <RecommendationCard
                  key={item.track._id}
                  item={item}
                  playing={isCurrent(item.track._id) && isPlaying}
                  onPlay={() => playTrack(recs.map((r) => r.track), i, { type: 'home', name: 'Made for you' })}
                  onDismiss={dismiss}
                />
              ))}
            </div>
          )}
        </Section>

        <Section title="Trending now" to="/search?sort=popular">
          <CardRow>
            {trending.map((t, i) => (
              <MediaCard key={t._id} title={t.title} subtitle={`${t.artist} · ${t.genre}`} colors={t.colors} playing={isCurrent(t._id) && isPlaying} onPlay={() => playTrack(trending, i, { type: 'home', name: 'Trending' })} />
            ))}
          </CardRow>
        </Section>
      </div>
    </div>
  );
}
