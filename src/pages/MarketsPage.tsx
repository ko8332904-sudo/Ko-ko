import React, { useMemo, useState } from 'react';
import { formatMoney, useVoltex } from '../context/VoltexContext';
import { TopBar } from '../components/TopBar';
import { AssetLogo } from '../components/AssetLogo';
import { AssetCategory } from '../types/voltex';

export const MarketsPage: React.FC = () => {
  const { markets, favorites, toggleFavorite, navigate } = useVoltex();
  const [viewMode, setViewMode] = useState<'spot' | 'favorite'>('spot');
  const [sortFilter, setSortFilter] = useState<'hot' | 'gainers' | 'losers'>('hot');
  const [activeTab, setActiveTab] = useState<'all' | AssetCategory>('all');
  const [search, setSearch] = useState('');

  const query = search.trim().toLowerCase();

  const displayed = useMemo(() => {
    let list = markets.filter((m) => {
      if (viewMode === 'favorite' && !favorites.includes(m.id)) return false;
      const matchesCat = activeTab === 'all' || m.category === activeTab;
      const matchesQuery =
        !query ||
        m.pair.toLowerCase().includes(query) ||
        m.name.toLowerCase().includes(query) ||
        m.categoryLabel.toLowerCase().includes(query) ||
        m.base.toLowerCase().includes(query);
      return matchesCat && matchesQuery;
    });

    if (sortFilter === 'gainers') {
      list = [...list].sort((a, b) => b.change - a.change);
    } else if (sortFilter === 'losers') {
      list = [...list].sort((a, b) => a.change - b.change);
    }

    return list;
  }, [markets, viewMode, favorites, activeTab, query, sortFilter]);

  return (
    <div className="relative flex flex-col min-h-screen w-full bg-surface text-on-surface overflow-x-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-full h-[280px] z-0"
        style={{
          background: 'radial-gradient(circle at center top, rgba(127, 51, 255, 0.20) 0%, transparent 70%)',
        }}
      />

      <TopBar />

      <main className="relative z-10 flex-1 w-full max-w-[1280px] mx-auto px-4 md:px-gutter-xl py-gutter-xl flex flex-col gap-gutter-md">
        {/* Top Market Mode & Search Row */}
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex flex-wrap items-center gap-gutter-lg">
            <h1 className="font-headline text-headline-lg text-on-surface">Markets</h1>
            <div className="flex items-center gap-gutter-md border-b border-outline">
              <button
                type="button"
                onClick={() => setViewMode('spot')}
                className={`pb-2 font-label text-label-md transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                  viewMode === 'spot'
                    ? 'border-primary text-primary-text'
                    : 'border-transparent text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Spot
              </button>
              <button
                type="button"
                onClick={() => setViewMode('favorite')}
                className={`pb-2 font-label text-label-md transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                  viewMode === 'favorite'
                    ? 'border-primary text-primary-text'
                    : 'border-transparent text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Favorite ({favorites.length})
              </button>
            </div>
          </div>

          <label className="w-full sm:w-80 block">
            <span className="sr-only font-label text-label-md">Search trading pairs</span>
            <div className="flex items-center bg-surface-container border border-outline rounded px-gutter-md transition-colors focus-within:border-primary">
              <span aria-hidden="true" className="material-symbols-outlined text-on-surface-variant text-[20px] shrink-0">
                search
              </span>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search crypto, stocks, gold, oil..."
                className="flex-1 bg-transparent border-none text-on-surface placeholder-on-surface-variant font-body text-body-md py-gutter-sm px-gutter-sm focus:ring-0 focus:outline-none"
              />
            </div>
          </label>
        </div>

        {/* Category Tabs & Hot / Gainers / Losers Filter */}
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div role="tablist" aria-label="Market categories" className="flex items-center gap-gutter-xs">
            {(
              [
                { key: 'all', label: 'All' },
                { key: 'crypto', label: 'Crypto' },
                { key: 'stock', label: 'Stocks' },
                { key: 'forex', label: 'Commodities & Forex' },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.key)}
                  className={
                    active
                      ? 'bg-primary text-on-primary font-label text-label-sm px-gutter-md py-gutter-xs rounded-full transition-colors whitespace-nowrap shrink-0'
                      : 'bg-surface-container border border-outline text-on-surface-variant hover:text-on-surface font-label text-label-sm px-gutter-md py-gutter-xs rounded-full transition-colors whitespace-nowrap shrink-0'
                  }
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-gutter-md">
            {(
              [
                { key: 'hot', label: 'Hot' },
                { key: 'gainers', label: 'Gainers' },
                { key: 'losers', label: 'Losers' },
              ] as const
            ).map((s) => (
              <button
                key={s.key}
                type="button"
                onClick={() => setSortFilter(s.key)}
                className={`font-label text-label-sm pb-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                  sortFilter === s.key
                    ? 'border-primary text-on-surface'
                    : 'border-transparent text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Markets Table */}
        <div className="bg-surface-container border border-outline rounded-md overflow-hidden">
          <div className="grid grid-cols-12 px-gutter-lg py-gutter-sm border-b border-outline">
            <span className="col-span-5 font-label text-label-sm text-on-surface-variant">Pair</span>
            <span className="col-span-3 text-right font-label text-label-sm text-on-surface-variant">Last Price</span>
            <span className="col-span-2 text-right font-label text-label-sm text-on-surface-variant">24h Change</span>
            <span className="col-span-2 text-right font-label text-label-sm text-on-surface-variant">Action</span>
          </div>

          <div className="divide-y divide-outline">
            {displayed.length === 0 ? (
              <div className="px-gutter-lg py-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
                <p className="font-body text-body-md text-on-surface-variant">
                  {viewMode === 'favorite'
                    ? 'No favorite markets selected yet.'
                    : `No trading pairs matched "${search}".`}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setActiveTab('all');
                    setViewMode('spot');
                  }}
                  className="font-label text-label-sm text-primary-text hover:underline"
                >
                  Show all markets
                </button>
              </div>
            ) : (
              displayed.map((m) => {
                const isFav = favorites.includes(m.id);
                return (
                  <div
                    key={m.id}
                    onClick={() => navigate('trade', m.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        navigate('trade', m.id);
                      }
                    }}
                    className="w-full text-left grid grid-cols-12 items-center px-gutter-lg py-gutter-md hover:bg-surface-container-high transition-colors duration-150 cursor-pointer"
                  >
                    <div className="col-span-5 flex items-center gap-gutter-sm min-w-0">
                      <button
                        type="button"
                        aria-label={isFav ? `Remove ${m.base} from favorites` : `Add ${m.base} to favorites`}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavorite(m.id);
                        }}
                        className={`p-1 rounded transition-colors shrink-0 ${
                          isFav ? 'text-amber-400' : 'text-on-surface-variant hover:text-on-surface'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[18px]">
                          {isFav ? 'star' : 'star_outline'}
                        </span>
                      </button>

                      <AssetLogo symbol={m.base} size={34} />

                      <div className="flex flex-col min-w-0">
                        <div className="flex items-baseline gap-1">
                          <span className="font-label text-label-lg text-on-surface">{m.base}</span>
                          <span className="font-label text-label-sm text-on-surface-variant">
                            / {m.quote}
                          </span>
                        </div>
                        <span className="font-label text-label-sm text-on-surface-variant truncate">
                          {m.name}
                        </span>
                      </div>
                    </div>

                    <div className="col-span-3 flex flex-col items-end">
                      <span
                        className={`font-mono text-mono-md tabular-nums transition-colors duration-300 ${
                          m.lastTickDirection === 'up'
                            ? 'text-success'
                            : m.lastTickDirection === 'down'
                            ? 'text-error'
                            : 'text-on-surface'
                        }`}
                      >
                        {formatMoney(m.price, m.decimals, '')}
                      </span>
                      <span className="font-mono text-label-sm text-on-surface-variant tabular-nums">
                        {formatMoney(m.price, m.decimals, m.prefix || '$')}
                      </span>
                    </div>

                    <div className="col-span-2 flex justify-end">
                      <span
                        className={`inline-flex items-center justify-center min-w-[78px] px-2.5 py-1 rounded-sm font-mono text-label-sm font-medium tabular-nums ${
                          m.change >= 0 ? 'bg-success text-white' : 'bg-error text-white'
                        }`}
                      >
                        {m.change >= 0 ? '+' : ''}
                        {m.change.toFixed(2)}%
                      </span>
                    </div>

                    <div className="col-span-2 text-right">
                      <span className="font-label text-label-sm text-primary-text">Trade</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </main>
    </div>
  );
};
