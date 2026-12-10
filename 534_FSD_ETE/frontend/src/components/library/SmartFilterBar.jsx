import { LayoutGrid, List, Search, X, CheckSquare } from 'lucide-react';

const SORTS = [
  ['recent', 'Recently added'],
  ['updated', 'Recently updated'],
  ['name', 'Alphabetical'],
  ['tracks', 'Most songs'],
];

// Search + sort + view toggle + select mode for the Smart Library
export default function SmartFilterBar({ query, onQuery, sort, onSort, view, onView, selectMode, onSelectMode }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative min-w-[200px] flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-faint" />
        <input
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder="Search playlists"
          aria-label="Search playlists"
          className="h-10 w-full rounded-full bg-white/[0.07] pl-9 pr-9 text-sm outline-none ring-1 ring-transparent placeholder:text-faint hover:bg-white/10 focus:ring-white/40"
        />
        {query && (
          <button onClick={() => onQuery('')} aria-label="Clear search" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-white">
            <X className="size-4" />
          </button>
        )}
      </div>

      <select
        value={sort}
        onChange={(e) => onSort(e.target.value)}
        aria-label="Sort playlists"
        className="h-10 rounded-full bg-white/[0.07] px-4 text-sm font-medium outline-none hover:bg-white/10 focus:ring-1 focus:ring-white/40"
      >
        {SORTS.map(([v, l]) => (
          <option key={v} value={v} className="bg-[#282828]">{l}</option>
        ))}
      </select>

      <div className="flex h-10 items-center rounded-full bg-white/[0.07] p-1" role="group" aria-label="View">
        {[['grid', LayoutGrid], ['list', List]].map(([v, Icon]) => (
          <button
            key={v}
            onClick={() => onView(v)}
            aria-pressed={view === v}
            aria-label={`${v} view`}
            className={`rounded-full p-1.5 transition ${view === v ? 'bg-white text-black' : 'text-muted hover:text-white'}`}
          >
            <Icon className="size-4" />
          </button>
        ))}
      </div>

      <button
        onClick={() => onSelectMode(!selectMode)}
        aria-pressed={selectMode}
        className={`flex h-10 items-center gap-2 rounded-full px-4 text-sm font-bold transition ${selectMode ? 'bg-brand text-black' : 'bg-white/[0.07] hover:bg-white/10'}`}
      >
        <CheckSquare className="size-4" /> {selectMode ? 'Done' : 'Select'}
      </button>
    </div>
  );
}
