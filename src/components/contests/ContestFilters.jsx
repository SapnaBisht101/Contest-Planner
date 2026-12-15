import { Search } from 'lucide-react';
import { PLATFORM_NAMES } from '../../utils/platforms.js';

export const VIEWS = [
  { value: 'all', label: 'All' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'today', label: 'Today' },
  { value: 'past', label: 'Past' },
];

export default function ContestFilters({ view, onView, query, onQuery, platform, onPlatform, sort, onSort }) {
  return (
    <div className="mb-5 space-y-3">
      <div role="tablist" aria-label="Contest view" className="flex gap-1 overflow-x-auto rounded-lg border border-line bg-raised p-1">
        {VIEWS.map((v) => (
          <button
            key={v.value}
            role="tab"
            type="button"
            aria-selected={view === v.value}
            onClick={() => onView(v.value)}
            className={`flex-1 whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${view === v.value ? 'bg-card text-ink' : 'text-muted hover:text-ink'}`}
          >
            {v.label}
          </button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto]">
        <div className="relative">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
          <label htmlFor="search" className="sr-only">Search contests by name</label>
          <input id="search" type="search" className="input pl-9" placeholder="Search by name" value={query} onChange={(e) => onQuery(e.target.value)} />
        </div>
        <div>
          <label htmlFor="platform-filter" className="sr-only">Filter by platform</label>
          <select id="platform-filter" className="input" value={platform} onChange={(e) => onPlatform(e.target.value)}>
            <option value="all">All platforms</option>
            {PLATFORM_NAMES.map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="sort" className="sr-only">Sort by date</label>
          <select id="sort" className="input" value={sort} onChange={(e) => onSort(e.target.value)}>
            <option value="asc">Soonest first</option>
            <option value="desc">Latest first</option>
          </select>
        </div>
      </div>
    </div>
  );
}
