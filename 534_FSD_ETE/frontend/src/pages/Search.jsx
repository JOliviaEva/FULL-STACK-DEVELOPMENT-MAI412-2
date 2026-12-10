import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search as SearchIcon, X, SearchX } from 'lucide-react';
import TrackList from '../components/music/TrackList';
import Chip from '../components/ui/Chip';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import { RowSkeleton } from '../components/ui/Skeleton';
import useDebounce from '../hooks/useDebounce';
import { trackApi } from '../api/services';
import { useToast } from '../context/ToastContext';

const SORTS = [['popular', 'Most popular'], ['newest', 'Newest'], ['title', 'Title A–Z'], ['artist', 'Artist A–Z'], ['shortest', 'Shortest'], ['longest', 'Longest']];

// Search + filter (genre, mood) + sort, all kept in the URL query string
export default function Search() {
  const [params, setParams] = useSearchParams();
  const toast = useToast();
  const [text, setText] = useState(params.get('q') || '');
  const q = useDebounce(text);
  const genre = params.get('genre') || '';
  const mood = params.get('mood') || '';
  const sort = params.get('sort') || 'popular';
  const [meta, setMeta] = useState({ genres: [], moods: [] });
  const [result, setResult] = useState(null);
  const [page, setPage] = useState(1);

  const setParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  useEffect(() => { trackApi.meta().then((r) => setMeta(r.data)).catch(() => {}); }, []);
  useEffect(() => { setText(params.get('q') || ''); }, [params]);
  useEffect(() => { if (q !== (params.get('q') || '')) setParam('q', q); }, [q]); // eslint-disable-line

  useEffect(() => {
    setPage(1);
    setResult(null);
    trackApi
      .list({ q, genre, mood, sort, page: 1, limit: 20 })
      .then((r) => setResult(r.data))
      .catch((e) => toast.error(e.message));
  }, [q, genre, mood, sort, toast]);

  const loadMore = async () => {
    const r = await trackApi.list({ q, genre, mood, sort, page: page + 1, limit: 20 });
    setPage(page + 1);
    setResult((prev) => ({ ...r.data, items: [...prev.items, ...r.data.items] }));
  };

  const hasFilters = q || genre || mood;

  return (
    <div className="px-4 pt-20 md:px-6">
      <div className="relative max-w-xl">
        <SearchIcon className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-faint" />
        <input
          autoFocus
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="What do you want to listen to?"
          aria-label="Search songs, artists or albums"
          className="h-12 w-full rounded-full bg-white/[0.08] pl-12 pr-11 text-base outline-none ring-1 ring-transparent placeholder:text-faint hover:bg-white/[0.12] focus:ring-2 focus:ring-white"
        />
        {text && (
          <button onClick={() => setText('')} aria-label="Clear" className="absolute right-4 top-1/2 -translate-y-1/2 text-muted hover:text-white"><X className="size-5" /></button>
        )}
      </div>

      <div className="mt-5 flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        <Chip active={!genre} onClick={() => setParam('genre', '')}>All genres</Chip>
        {meta.genres.map((g) => (
          <Chip key={g.name} active={genre === g.name} dot={g.colors?.[0]} onClick={() => setParam('genre', genre === g.name ? '' : g.name)}>{g.name}</Chip>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <select value={mood} onChange={(e) => setParam('mood', e.target.value)} aria-label="Filter by mood" className="h-9 rounded-full bg-white/[0.07] px-4 text-sm outline-none">
          <option value="" className="bg-[#282828]">Any mood</option>
          {meta.moods.map((m) => <option key={m.name} value={m.name} className="bg-[#282828]">{m.name}</option>)}
        </select>
        <select value={sort} onChange={(e) => setParam('sort', e.target.value)} aria-label="Sort by" className="h-9 rounded-full bg-white/[0.07] px-4 text-sm outline-none">
          {SORTS.map(([v, l]) => <option key={v} value={v} className="bg-[#282828]">{l}</option>)}
        </select>
        {hasFilters && <Button variant="ghost" size="sm" onClick={() => { setText(''); setParams({}, { replace: true }); }}>Clear filters</Button>}
        {result && <span className="ml-auto text-sm text-muted">{result.total} songs</span>}
      </div>

      <div className="mt-6">
        {!result ? (
          <RowSkeleton count={8} />
        ) : result.items.length === 0 ? (
          <EmptyState icon={SearchX} title={`No results${q ? ` for "${q}"` : ''}`} message="Check the spelling, or try fewer filters." />
        ) : (
          <>
            <TrackList items={result.items} context={{ type: 'search', name: 'Search results' }} />
            {result.page < result.pages && (
              <div className="mt-6 flex justify-center"><Button variant="outline" onClick={loadMore}>Load more</Button></div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
