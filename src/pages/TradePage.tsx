import React, { useEffect, useMemo, useState } from 'react';
import { formatMoney, useVoltex } from '../context/VoltexContext';
import { TopBar } from '../components/TopBar';
import { AssetLogo } from '../components/AssetLogo';
import { AssetCategory } from '../types/voltex';

const ASSET_DEFAULT_PAIR: Record<AssetCategory, string> = {
  crypto: 'btc-usdt',
  stock: 'nvda-usd',
  forex: 'xau-usd',
};

export const TradePage: React.FC = () => {
  const {
    markets,
    selectedMarket,
    setSelectedPairId,
    fetchCandles,
    usdtBalance,
    openOrders,
    placeOrder,
    cancelOrder,
    cancelAllOrders,
  } = useVoltex();

  const [side, setSide] = useState<'Buy' | 'Sell'>('Buy');
  const [orderType, setOrderType] = useState<'Limit' | 'Market'>('Limit');
  const [timeframe, setTimeframe] = useState<'15m' | '1H' | '4H' | '1D'>('1H');
  const [candleSeries, setCandleSeries] = useState<number[]>(selectedMarket.history);
  const [priceInput, setPriceInput] = useState<string>(
    selectedMarket.price.toFixed(selectedMarket.decimals)
  );
  const [amountInput, setAmountInput] = useState<string>(String(selectedMarket.defaultAmount));
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  useEffect(() => {
    setPriceInput(selectedMarket.price.toFixed(selectedMarket.decimals));
    setAmountInput(String(selectedMarket.defaultAmount));
    setCandleSeries(selectedMarket.history);
    setFeedback(null);
  }, [selectedMarket.id]);

  // Fetch real historical candles for selected market + timeframe
  useEffect(() => {
    let active = true;
    fetchCandles(selectedMarket.id, timeframe).then((pts) => {
      if (active && pts.length >= 2) {
        setCandleSeries(pts);
      }
    });
    return () => {
      active = false;
    };
  }, [selectedMarket.id, timeframe, fetchCandles]);

  useEffect(() => {
    if (orderType === 'Market') {
      setPriceInput(selectedMarket.price.toFixed(selectedMarket.decimals));
    }
  }, [orderType, selectedMarket.price, selectedMarket.decimals]);

  const orderBook = useMemo(() => {
    const p = selectedMarket.price;
    const step = p > 1000 ? 7 : p > 10 ? 0.08 : 0.0004;
    const dec = selectedMarket.decimals;
    const asks = [
      { price: p + step * 3, amount: '0.412' },
      { price: p + step * 2, amount: '1.205' },
      { price: p + step, amount: '0.884' },
    ].map((row) => ({
      ...row,
      formattedPrice: row.price.toLocaleString('en-US', {
        minimumFractionDigits: dec,
        maximumFractionDigits: dec,
      }),
    }));
    const bids = [
      { price: p - step, amount: '0.640' },
      { price: p - step * 2, amount: '1.530' },
      { price: p - step * 3, amount: '2.115' },
    ].map((row) => ({
      ...row,
      formattedPrice: row.price.toLocaleString('en-US', {
        minimumFractionDigits: dec,
        maximumFractionDigits: dec,
      }),
    }));
    return { asks, bids };
  }, [selectedMarket.price, selectedMarket.decimals]);

  const chartGeometry = useMemo(() => {
    const pts = candleSeries.length >= 2 ? [...candleSeries] : [...selectedMarket.history];
    pts[pts.length - 1] = selectedMarket.price;
    const min = Math.min(...pts);
    const max = Math.max(...pts);
    const span = max - min || 1;
    const coords = pts.map((val, idx) => {
      const x = 10 + (idx / (pts.length - 1)) * 400;
      const y = 148 - ((val - min) / span) * 114;
      return { x, y, val };
    });
    const pathD = coords
      .map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
      .join(' ');
    return { coords, pathD };
  }, [candleSeries, selectedMarket.history, selectedMarket.price]);

  const parsedPrice = parseFloat(priceInput) || 0;
  const parsedAmount = parseFloat(amountInput) || 0;
  const activePrice = orderType === 'Market' ? selectedMarket.price : parsedPrice;
  const totalValue = activePrice * parsedAmount;

  const handlePercentClick = (pct: number) => {
    const refPrice = activePrice || selectedMarket.price;
    if (refPrice <= 0) return;
    const amt = (usdtBalance * pct) / refPrice;
    const decimals = selectedMarket.category === 'stock' ? 0 : 4;
    setAmountInput(amt.toFixed(decimals));
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const res = placeOrder({
      side,
      orderType,
      price: activePrice,
      amount: parsedAmount,
    });
    setFeedback({ ok: res.ok, text: res.message });
    window.setTimeout(() => setFeedback(null), 3200);
  };

  return (
    <div className="relative flex flex-col min-h-screen w-full bg-surface text-on-surface overflow-x-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-full h-[260px] z-0"
        style={{
          background: 'radial-gradient(circle at center top, rgba(127, 51, 255, 0.20) 0%, transparent 70%)',
        }}
      />

      <TopBar />

      <main className="relative z-10 flex-1 w-full max-w-[1280px] mx-auto px-4 md:px-gutter-xl py-gutter-lg flex flex-col gap-gutter-md">
        {/* Top Pair Ticker & Asset Switcher */}
        <div className="bg-surface-container border border-outline rounded-md px-gutter-lg py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex flex-wrap items-center gap-gutter-lg">
            <div className="flex items-center gap-gutter-sm">
              <AssetLogo symbol={selectedMarket.base} size={36} />
              <select
                aria-label="Select trading pair"
                value={selectedMarket.id}
                onChange={(e) => setSelectedPairId(e.target.value)}
                className="bg-surface-container border border-outline-variant rounded px-2 py-1 font-headline text-headline-lg text-on-surface focus:border-primary focus:ring-0 focus:outline-none cursor-pointer"
              >
                {markets.map((m) => (
                  <option key={m.id} value={m.id} className="bg-surface-container text-on-surface text-base">
                    {m.pair}
                  </option>
                ))}
              </select>
              <span
                className={`inline-flex items-center justify-center px-2 py-0.5 rounded-sm font-mono text-label-sm font-medium tabular-nums ${
                  selectedMarket.change >= 0 ? 'bg-success text-white' : 'bg-error text-white'
                }`}
              >
                {selectedMarket.change >= 0 ? '+' : ''}
                {selectedMarket.change.toFixed(2)}%
              </span>
            </div>

            <span className="font-headline text-headline-lg text-on-surface tabular-nums">
              {formatMoney(selectedMarket.price, selectedMarket.decimals, selectedMarket.prefix)}
            </span>
          </div>

          <div role="tablist" aria-label="Trade asset class" className="flex items-center gap-gutter-xs">
            {(
              [
                { key: 'crypto', label: 'Crypto' },
                { key: 'stock', label: 'Stocks' },
                { key: 'forex', label: 'Commodities & Forex' },
              ] as const
            ).map((tab) => {
              const active = selectedMarket.category === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedPairId(ASSET_DEFAULT_PAIR[tab.key])}
                  className={
                    active
                      ? 'bg-primary text-on-primary font-label text-label-sm px-gutter-md py-gutter-xs rounded-full transition-colors whitespace-nowrap shrink-0'
                      : 'bg-surface-container-high border border-outline text-on-surface-variant hover:text-on-surface font-label text-label-sm px-gutter-md py-gutter-xs rounded-full transition-colors whitespace-nowrap shrink-0'
                  }
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3-Column Trading Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-start">
          {/* Left (5 cols): Chart & Open Orders */}
          <div className="lg:col-span-5 flex flex-col gap-gutter-md">
            <section
              aria-label="Price chart"
              className="bg-surface-container border border-outline rounded-md p-gutter-md flex flex-col gap-gutter-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-gutter-sm">
                  <span className="font-title text-title-md text-on-surface">
                    Price Action ({timeframe})
                  </span>
                  <div className="flex items-center gap-1">
                    {(['15m', '1H', '4H', '1D'] as const).map((tf) => (
                      <button
                        key={tf}
                        type="button"
                        onClick={() => setTimeframe(tf)}
                        className={`px-1.5 py-0.5 rounded-sm font-mono text-label-sm transition-colors ${
                          timeframe === tf
                            ? 'bg-surface-container-high text-primary-text border border-outline-variant'
                            : 'text-on-surface-variant hover:text-on-surface'
                        }`}
                      >
                        {tf}
                      </button>
                    ))}
                  </div>
                </div>
                <span className="font-mono text-label-sm text-primary-text">
                  VOL {selectedMarket.volumeLabel}
                </span>
              </div>

              <div className="relative">
                <svg
                  viewBox="0 0 420 180"
                  className="w-full h-44"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-label="Price chart"
                  onMouseLeave={() => setHoveredIdx(null)}
                >
                  <line x1="0" y1="45" x2="420" y2="45" stroke="#1E1E2D" strokeWidth="1" />
                  <line x1="0" y1="90" x2="420" y2="90" stroke="#1E1E2D" strokeWidth="1" />
                  <line x1="0" y1="135" x2="420" y2="135" stroke="#1E1E2D" strokeWidth="1" />
                  <path
                    d={chartGeometry.pathD}
                    stroke="#7F33FF"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {chartGeometry.coords.map((pt, idx) => (
                    <circle
                      key={idx}
                      cx={pt.x}
                      cy={pt.y}
                      r={idx === chartGeometry.coords.length - 1 ? 5 : hoveredIdx === idx ? 4 : 8}
                      fill={
                        idx === chartGeometry.coords.length - 1
                          ? '#22C55E'
                          : hoveredIdx === idx
                          ? '#A377FF'
                          : 'transparent'
                      }
                      className="cursor-crosshair"
                      onMouseEnter={() => setHoveredIdx(idx)}
                    />
                  ))}
                </svg>

                {hoveredIdx !== null && chartGeometry.coords[hoveredIdx] && (
                  <div className="absolute top-1 left-2 bg-surface-container-high border border-outline-variant rounded-sm px-2 py-0.5 font-mono text-label-sm text-on-surface tabular-nums pointer-events-none">
                    {formatMoney(
                      chartGeometry.coords[hoveredIdx].val,
                      selectedMarket.decimals,
                      selectedMarket.prefix
                    )}
                  </div>
                )}
              </div>
            </section>

            <section
              aria-label="Open orders"
              className="bg-surface-container border border-outline rounded-md flex flex-col"
            >
              <div className="flex items-center justify-between px-gutter-md py-gutter-sm border-b border-outline">
                <h2 className="font-title text-title-md text-on-surface">
                  Open Orders ({openOrders.length})
                </h2>
                {openOrders.length > 0 && (
                  <button
                    type="button"
                    onClick={cancelAllOrders}
                    className="font-label text-label-sm text-primary-text hover:underline"
                  >
                    Cancel All
                  </button>
                )}
              </div>

              <div className="divide-y divide-outline">
                {openOrders.length === 0 ? (
                  <div className="p-gutter-md text-center font-body text-body-md text-on-surface-variant">
                    No active open orders.
                  </div>
                ) : (
                  openOrders.map((ord) => (
                    <div key={ord.id} className="p-gutter-md flex items-center justify-between gap-2">
                      <div className="flex flex-col gap-gutter-xs">
                        <div className="flex items-center gap-gutter-sm">
                          <span
                            className={`font-label text-label-sm ${
                              ord.side === 'Buy' ? 'text-success' : 'text-error'
                            }`}
                          >
                            {ord.side} {ord.orderType}
                          </span>
                          <span className="font-label text-label-md text-on-surface">{ord.pair}</span>
                        </div>
                        <span className="font-mono text-label-sm text-on-surface-variant tabular-nums">
                          {ord.amount} {ord.unitLabel} @ ${formatMoney(ord.price, 2, '')}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => cancelOrder(ord.id)}
                        className="bg-surface-container-high border border-outline rounded-sm px-gutter-sm py-gutter-xs font-label text-label-sm text-on-surface-variant hover:text-on-surface transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>

          {/* Middle (3 cols): Order Book */}
          <aside
            aria-label="Order book"
            className="lg:col-span-3 bg-surface-container border border-outline rounded-md p-gutter-md flex flex-col gap-gutter-xs"
          >
            <div className="flex items-center justify-between pb-gutter-xs border-b border-outline">
              <span className="font-label text-label-sm text-on-surface-variant">Price</span>
              <span className="font-label text-label-sm text-on-surface-variant">Amount</span>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              {orderBook.asks.map((ask, idx) => (
                <button
                  key={`ask-${idx}`}
                  type="button"
                  onClick={() => {
                    setOrderType('Limit');
                    setPriceInput(ask.price.toFixed(selectedMarket.decimals));
                  }}
                  className="flex items-center justify-between hover:bg-surface-container-high px-1 py-0.5 rounded-sm transition-colors"
                >
                  <span className="font-mono text-label-sm text-error tabular-nums">
                    {ask.formattedPrice}
                  </span>
                  <span className="font-mono text-label-sm text-on-surface-variant tabular-nums">
                    {ask.amount}
                  </span>
                </button>
              ))}
            </div>

            <div className="py-gutter-sm my-gutter-xs border-y border-outline text-center">
              <span className="font-mono text-mono-md text-on-surface tabular-nums">
                {formatMoney(selectedMarket.price, selectedMarket.decimals, '')}
              </span>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              {orderBook.bids.map((bid, idx) => (
                <button
                  key={`bid-${idx}`}
                  type="button"
                  onClick={() => {
                    setOrderType('Limit');
                    setPriceInput(bid.price.toFixed(selectedMarket.decimals));
                  }}
                  className="flex items-center justify-between hover:bg-surface-container-high px-1 py-0.5 rounded-sm transition-colors"
                >
                  <span className="font-mono text-label-sm text-success tabular-nums">
                    {bid.formattedPrice}
                  </span>
                  <span className="font-mono text-label-sm text-on-surface-variant tabular-nums">
                    {bid.amount}
                  </span>
                </button>
              ))}
            </div>
          </aside>

          {/* Right (4 cols): Spot Order Form */}
          <form
            aria-label="Spot order form"
            onSubmit={handleSubmitOrder}
            className="lg:col-span-4 bg-surface-container border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md"
          >
            <div className="grid grid-cols-2 gap-gutter-xs bg-surface-container-low p-gutter-xs rounded">
              <button
                type="button"
                onClick={() => setSide('Buy')}
                className={
                  side === 'Buy'
                    ? 'bg-primary text-on-primary font-label text-label-md py-gutter-xs rounded-sm transition-colors'
                    : 'text-on-surface-variant hover:text-on-surface font-label text-label-md py-gutter-xs rounded-sm transition-colors'
                }
              >
                Buy
              </button>
              <button
                type="button"
                onClick={() => setSide('Sell')}
                className={
                  side === 'Sell'
                    ? 'bg-primary text-on-primary font-label text-label-md py-gutter-xs rounded-sm transition-colors'
                    : 'text-on-surface-variant hover:text-on-surface font-label text-label-md py-gutter-xs rounded-sm transition-colors'
                }
              >
                Sell
              </button>
            </div>

            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm text-on-surface-variant">Order Type</span>
              <div className="flex items-center gap-gutter-sm">
                {(['Limit', 'Market'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setOrderType(t)}
                    className={`font-label text-label-sm transition-colors ${
                      orderType === t ? 'text-primary-text' : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant">
                {selectedMarket.priceLabel}
              </span>
              <input
                type="number"
                value={orderType === 'Market' ? selectedMarket.price.toFixed(selectedMarket.decimals) : priceInput}
                onChange={(e) => setPriceInput(e.target.value)}
                disabled={orderType === 'Market'}
                step={selectedMarket.decimals === 4 ? '0.0001' : '0.01'}
                className="w-full bg-surface-container-high border border-outline rounded text-on-surface font-mono text-mono-md py-gutter-sm px-gutter-md tabular-nums focus:border-primary focus:ring-0 focus:outline-none disabled:opacity-70"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant">
                {selectedMarket.amountLabel}
              </span>
              <input
                type="number"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                step={selectedMarket.amountStep}
                min="0"
                className="w-full bg-surface-container-high border border-outline rounded text-on-surface font-mono text-mono-md py-gutter-sm px-gutter-md tabular-nums focus:border-primary focus:ring-0 focus:outline-none"
              />
            </label>

            <div className="grid grid-cols-4 gap-gutter-xs">
              {[0.25, 0.5, 0.75, 1].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => handlePercentClick(pct)}
                  className="bg-surface-container-high border border-outline rounded-sm py-gutter-xs text-on-surface-variant hover:text-on-surface font-mono text-label-sm transition-colors"
                >
                  {pct * 100}%
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm text-on-surface-variant">Available</span>
              <span className="font-mono text-label-sm text-on-surface tabular-nums">
                {formatMoney(usdtBalance, 2, '')} {selectedMarket.quote}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm text-on-surface-variant">Total</span>
              <span className="font-mono text-mono-md text-on-surface tabular-nums">
                {formatMoney(totalValue, 2, '')} {selectedMarket.quote}
              </span>
            </div>

            <button
              type="submit"
              className="w-full bg-primary text-on-primary font-label text-label-lg py-gutter-md px-gutter-lg rounded transition-colors duration-150 hover:bg-primary-container"
            >
              {side} {selectedMarket.base}
            </button>

            {feedback && (
              <p
                className={`font-label text-label-sm text-center ${
                  feedback.ok ? 'text-success' : 'text-error'
                }`}
              >
                {feedback.text}
              </p>
            )}
          </form>
        </div>
      </main>
    </div>
  );
};
