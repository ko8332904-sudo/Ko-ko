import React, { useState } from 'react';
import { formatMoney, useVoltex } from '../context/VoltexContext';
import { TopBar } from '../components/TopBar';
import { AssetLogo } from '../components/AssetLogo';
import { AssetCategory } from '../types/voltex';

const HOME_PAIR_IDS = ['btc-usdt', 'eth-usdt', 'nvda-usd', 'aapl-usd', 'eur-usd', 'xau-usd'];

export const HomePage: React.FC = () => {
  const { markets, navigate, totalEquityUsd, settings, updateSettings } = useVoltex();
  const [selectedTab, setSelectedTab] = useState<'all' | AssetCategory>('all');

  const homeMarkets = markets.filter((m) => HOME_PAIR_IDS.includes(m.id));
  const filteredMarkets =
    selectedTab === 'all' ? homeMarkets : homeMarkets.filter((m) => m.category === selectedTab);

  const cryptoSpotUsd = totalEquityUsd * (15420.4 / 24850.4);
  const equitiesUsd = totalEquityUsd * (6180.0 / 24850.4);
  const forexGoldUsd = Math.max(0, totalEquityUsd - cryptoSpotUsd - equitiesUsd);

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

      <main className="relative z-10 flex-1 w-full max-w-[1280px] mx-auto px-4 md:px-gutter-xl py-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Left Column: Portfolio & Quick Actions (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
          <section
            aria-label="Portfolio overview"
            className="bg-surface-container border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md"
          >
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-on-surface-variant">Total Balance</span>
              <button
                type="button"
                onClick={() => updateSettings({ hideBalance: !settings.hideBalance })}
                aria-label={settings.hideBalance ? 'Show balance' : 'Hide balance'}
                className="text-on-surface-variant hover:text-on-surface p-gutter-xs inline-flex items-center justify-center transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">
                  {settings.hideBalance ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <div className="font-headline text-headline-lg text-on-surface tabular-nums">
                {settings.hideBalance ? '••••••••' : formatMoney(totalEquityUsd)}
              </div>
              <div className="flex items-center gap-gutter-sm">
                <span className={`font-mono text-mono-md tabular-nums ${totalEquityUsd > 0 ? 'text-success' : 'text-on-surface-variant'}`}>
                  {settings.hideBalance
                    ? '••••••'
                    : totalEquityUsd > 0
                    ? `+${formatMoney(totalEquityUsd * 0.0525)} (+5.25%)`
                    : '$0.00 (0.00%)'}
                </span>
                <span className="font-label text-label-sm text-on-surface-variant">Today</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-gutter-sm pt-gutter-xs">
              <button
                type="button"
                onClick={() => navigate('deposit')}
                className="bg-primary text-on-primary font-label text-label-md py-gutter-sm px-gutter-sm rounded flex flex-col items-center justify-center gap-gutter-xs transition-colors duration-150 hover:bg-primary-container"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-[18px]">
                  arrow_downward
                </span>
                <span className="font-label text-label-sm">Deposit</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('withdraw')}
                className="bg-surface-container-high border border-outline text-on-surface font-label text-label-md py-gutter-sm px-gutter-sm rounded flex flex-col items-center justify-center gap-gutter-xs transition-colors duration-150 hover:border-outline-variant"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-[18px]">
                  arrow_upward
                </span>
                <span className="font-label text-label-sm">Withdraw</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('trade')}
                className="bg-surface-container-high border border-outline text-on-surface font-label text-label-md py-gutter-sm px-gutter-sm rounded flex flex-col items-center justify-center gap-gutter-xs transition-colors duration-150 hover:border-outline-variant"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-[18px]">
                  swap_horiz
                </span>
                <span className="font-label text-label-sm">Trade</span>
              </button>
            </div>
          </section>

          <section
            aria-label="Asset allocation"
            className="bg-surface-container border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md"
          >
            <h2 className="font-title text-title-md text-on-surface">Portfolio Breakdown</h2>
            <div className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between">
                <span className="font-body text-body-md text-on-surface-variant">Crypto Spot</span>
                <span className="font-mono text-mono-md text-on-surface tabular-nums">
                  {settings.hideBalance ? '••••••' : formatMoney(cryptoSpotUsd)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-body text-body-md text-on-surface-variant">US Equities</span>
                <span className="font-mono text-mono-md text-on-surface tabular-nums">
                  {settings.hideBalance ? '••••••' : formatMoney(equitiesUsd)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-body text-body-md text-on-surface-variant">Forex &amp; Gold</span>
                <span className="font-mono text-mono-md text-on-surface tabular-nums">
                  {settings.hideBalance ? '••••••' : formatMoney(forexGoldUsd)}
                </span>
              </div>
            </div>
          </section>
        </div>

        {/* Right Column: Live Markets (7 cols) */}
        <section aria-label="Markets" className="lg:col-span-7 flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div className="flex flex-wrap items-center gap-gutter-md">
              <h1 className="font-title text-title-md text-on-surface">Live Markets</h1>
              <div role="tablist" aria-label="Market categories" className="flex items-center gap-gutter-xs">
                {(
                  [
                    { key: 'all', label: 'All' },
                    { key: 'crypto', label: 'Crypto' },
                    { key: 'stock', label: 'Stocks' },
                    { key: 'forex', label: 'Forex' },
                  ] as const
                ).map((tab) => {
                  const active = selectedTab === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedTab(tab.key)}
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
            </div>

            <button
              type="button"
              onClick={() => navigate('markets')}
              className="font-label text-label-md text-primary-text hover:underline whitespace-nowrap shrink-0"
            >
              View All
            </button>
          </div>

          <div className="bg-surface-container border border-outline rounded-md divide-y divide-outline">
            {filteredMarkets.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => navigate('trade', m.id)}
                className="w-full text-left grid grid-cols-12 items-center px-gutter-lg py-gutter-md hover:bg-surface-container-high transition-colors duration-150"
              >
                <div className="col-span-6 flex items-center gap-gutter-sm">
                  <AssetLogo symbol={m.base} size={36} />
                  <div className="flex flex-col">
                    <div className="flex items-baseline gap-1">
                      <span className="font-label text-label-lg text-on-surface">{m.base}</span>
                      <span className="font-label text-label-sm text-on-surface-variant">/ {m.quote}</span>
                    </div>
                    <span className="font-label text-label-sm text-on-surface-variant">
                      {m.name} · {m.categoryLabel}
                    </span>
                  </div>
                </div>
                <div className="col-span-3 text-right">
                  <span
                    className={`font-mono text-mono-md tabular-nums transition-colors duration-300 ${
                      m.lastTickDirection === 'up'
                        ? 'text-success'
                        : m.lastTickDirection === 'down'
                        ? 'text-error'
                        : 'text-on-surface'
                    }`}
                  >
                    {formatMoney(m.price, m.decimals, m.prefix)}
                  </span>
                </div>
                <div className="col-span-3 flex justify-end">
                  <span
                    className={`inline-flex items-center justify-center min-w-[74px] px-2.5 py-1 rounded-sm font-mono text-label-sm font-medium tabular-nums ${
                      m.change >= 0 ? 'bg-success text-white' : 'bg-error text-white'
                    }`}
                  >
                    {m.change >= 0 ? '+' : ''}
                    {m.change.toFixed(2)}%
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};
