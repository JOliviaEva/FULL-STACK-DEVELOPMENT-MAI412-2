import { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import PageHero from '../components/ui/PageHero';
import Cover from '../components/ui/Cover';
import PlayButton from '../components/ui/PlayButton';
import EmptyState from '../components/ui/EmptyState';
import Button from '../components/ui/Button';
import { RowSkeleton } from '../components/ui/Skeleton';
import TrackList from '../components/music/TrackList';
import { feedbackApi } from '../api/services';
import { useLibrary } from '../context/LibraryContext';
import { usePlayer } from '../context/PlayerContext';
import { useAuth } from '../context/AuthContext';
import { plural } from '../lib/format';
import { Link } from 'react-router-dom';

export default function LikedSongs() {
  const { user } = useAuth();
  const { likedCount, isLiked } = useLibrary();
  const { playTracks, context, isPlaying, toggle } = usePlayer();
  const [items, setItems] = useState(null);

  // Reload when a song is liked / unliked anywhere in the app
  useEffect(() => {
    feedbackApi.liked().then((r) => setItems(r.data)).catch(() => setItems([]));
  }, [likedCount]);

  const visible = (items || []).filter((i) => isLiked(i.track._id));
  const isThis = context.type === 'liked';

  return (
    <div>
      <PageHero color="#5038a0">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end">
          <Cover icon="heart" colors={['#450af5', '#c4efd9']} className="size-44 md:size-56" iconClass="size-16" />
          <div>
            <p className="text-sm font-bold">Playlist</p>
            <h1 className="mt-1 text-5xl font-extrabold tracking-tighter md:text-7xl">Liked Songs</h1>
            <p className="mt-4 text-sm text-white/80"><b>{user.name}</b> · {plural(visible.length, 'song')}</p>
          </div>
        </div>
      </PageHero>
      <div className="px-4 md:px-6">
        <div className="py-4">
          <PlayButton size="lg" playing={isThis && isPlaying} onClick={() => (isThis ? toggle() : visible.length && playTracks(visible.map((i) => i.track), 0, { type: 'liked', name: 'Liked Songs' }))} />
        </div>
        {!items ? (
          <RowSkeleton />
        ) : visible.length === 0 ? (
          <EmptyState icon={Heart} title="Songs you like will appear here" message="Save songs by tapping the heart icon." action={<Link to="/search"><Button variant="white">Find songs</Button></Link>} />
        ) : (
          <TrackList items={visible} showAdded context={{ type: 'liked', name: 'Liked Songs' }} />
        )}
      </div>
    </div>
  );
}
