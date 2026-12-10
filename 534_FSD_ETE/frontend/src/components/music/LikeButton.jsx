import { Heart } from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';

export default function LikeButton({ track, className = '', size = 'size-4' }) {
  const { isLiked, toggleLike } = useLibrary();
  const liked = isLiked(track._id);
  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        toggleLike(track);
      }}
      aria-label={liked ? 'Remove from Liked Songs' : 'Save to Liked Songs'}
      title={liked ? 'Remove from Liked Songs' : 'Save to Liked Songs'}
      aria-pressed={liked}
      className={`inline-flex items-center justify-center rounded-full p-1.5 transition-all hover:scale-110 active:scale-90 ${liked ? 'text-brand' : 'text-muted hover:text-white'} ${className}`}
    >
      <Heart className={`${size} ${liked ? 'fill-current' : ''}`} />
    </button>
  );
}
