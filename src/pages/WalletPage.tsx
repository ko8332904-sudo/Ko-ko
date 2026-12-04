import React, { useState } from 'react';
import { formatMoney, useVoltex } from '../context/VoltexContext';
import { TopBar } from '../components/TopBar';
import { AssetLogo } from '../components/AssetLogo';

export const WalletPage: React.FC = () => {
  const {
    holdings,
    markets,
    totalEquityUsd,
    spotBalance,
    fundingBalance,
    transferBetweenAccounts,
    navigate,
  } = useVoltex();

  const [showTransfer, setShowTransfer] = useState(false);
  const [transferFrom, setTransferFrom] = useState<'spot' | 'funding'>('spot');
  const [transferAmt, setTransferAmt] = useState('500.00');
  const [transferMsg, setTransferMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const btcMarket = markets.find((m) => m.id === 'btc-usdt');
  const btcPrice = btcMarket ? btcMarket.price : 53020.34;
  const btcEquivalent = totalEquityUsd / btcPrice;

  const getUsdValue = (symbol: string, balance: number, fixedPrice?: number) => {
    if (fixedPrice !== undefined) return balance * fixedPrice;
    const m = markets.find((mk) => mk.base === symbol);
    return balance * (m ? m.price : 0);
  };

  const handleTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(transferAmt) || 0;
    const ok = transferBetweenAccounts(transferFrom, amt);
    if (ok) {
      setTransferMsg({
        ok: true,
        text: `Transferred ${formatMoney(amt)} from ${transferFrom === 'spot' ? 'Spot' : 'Funding'} to ${
          transferFrom === 'spot' ? 'Funding' : 'Spot'
        }.`,
      });
    } else {
      setTransferMsg({ ok: false, text: 'Invalid amount or insufficient balance.' });
    }
    window.setTimeout(() => setTransferMsg(null), 2600);
  };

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
        {/* Left Column: Equity & Actions (5 cols) */}
        <section
          aria-label="Wallet equity"
          className="lg:col-span-5 bg-surface-container border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md"
        >
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-on-surface-variant">Total Equity</span>
            <span className="font-mono text-label-sm text-on-surface-variant tabular-nums">
              {btcEquivalent.toFixed(4)} BTC
            </span>
          </div>

          <h1 className="font-headline text-headline-lg text-on-surface tabular-nums">
            {formatMoney(totalEquityUsd)}
          </h1>

          <div className="grid grid-cols-2 gap-gutter-sm">
            <div className="bg-surface-container-high border border-outline rounded-sm p-gutter-md flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant">Spot Account</span>
              <span className="font-mono text-mono-md text-on-surface tabular-nums">
                {formatMoney(spotBalance)}
              </span>
            </div>
            <div className="bg-surface-container-high border border-outline rounded-sm p-gutter-md flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant">Funding</span>
              <span className="font-mono text-mono-md text-on-surface tabular-nums">
                {formatMoney(fundingBalance)}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-gutter-sm pt-gutter-xs">
            <button
              type="button"
              onClick={() => navigate('deposit')}
              className="bg-primary text-on-primary font-label text-label-md py-gutter-sm px-gutter-sm rounded flex items-center justify-center gap-gutter-xs transition-colors duration-150 hover:bg-primary-container"
            >
              <span aria-hidden="true" className="material-symbols-outlined text-[18px]">
                arrow_downward
              </span>
              <span className="font-label text-label-sm">Deposit</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('withdraw')}
              className="bg-surface-container-high border border-outline text-on-surface font-label text-label-md py-gutter-sm px-gutter-sm rounded flex items-center justify-center gap-gutter-xs transition-colors duration-150 hover:border-outline-variant"
            >
              <span aria-hidden="true" className="material-symbols-outlined text-[18px]">
                arrow_upward
              </span>
              <span className="font-label text-label-sm">Withdraw</span>
            </button>
            <button
              type="button"
              onClick={() => setShowTransfer((s) => !s)}
              className={`border font-label text-label-md py-gutter-sm px-gutter-sm rounded flex items-center justify-center gap-gutter-xs transition-colors duration-150 ${
                showTransfer
                  ? 'bg-primary-container/40 border-primary text-primary-text'
                  : 'bg-surface-container-high border-outline text-on-surface hover:border-outline-variant'
              }`}
            >
              <span aria-hidden="true" className="material-symbols-outlined text-[18px]">
                swap_horiz
              </span>
              <span className="font-label text-label-sm">Transfer</span>
            </button>
          </div>

          {showTransfer && (
            <form
              onSubmit={handleTransfer}
              className="mt-gutter-xs pt-gutter-md border-t border-outline flex flex-col gap-gutter-sm"
            >
              <div className="flex items-center justify-between">
                <span className="font-label text-label-sm text-on-surface">
                  {transferFrom === 'spot' ? 'Spot → Funding' : 'Funding → Spot'}
                </span>
                <button
                  type="button"
                  onClick={() => setTransferFrom((f) => (f === 'spot' ? 'funding' : 'spot'))}
                  className="font-label text-label-sm text-primary-text hover:underline"
                >
                  Reverse
                </button>
              </div>
              <div className="flex items-center gap-gutter-sm">
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  value={transferAmt}
                  onChange={(e) => setTransferAmt(e.target.value)}
                  className="flex-1 bg-surface-container-high border border-outline rounded text-on-surface font-mono text-mono-md py-gutter-xs px-gutter-sm tabular-nums focus:border-primary focus:ring-0 focus:outline-none"
                />
                <button
                  type="submit"
                  className="bg-primary text-on-primary font-label text-label-sm px-gutter-md py-gutter-xs rounded hover:bg-primary-container transition-colors"
                >
                  Confirm
                </button>
              </div>
              {transferMsg && (
                <p className={`font-label text-label-sm ${transferMsg.ok ? 'text-success' : 'text-error'}`}>
                  {transferMsg.text}
                </p>
              )}
            </form>
          )}
        </section>

        {/* Right Column: Assets Table (7 cols) */}
        <section aria-label="Asset balances" className="lg:col-span-7 flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-md text-on-surface">Assets</h2>
            <span className="font-label text-label-sm text-on-surface-variant">
              {holdings.length} Holdings
            </span>
          </div>

          <div className="bg-surface-container border border-outline rounded-md divide-y divide-outline">
            <div className="grid grid-cols-12 px-gutter-lg py-gutter-sm">
              <span className="col-span-5 font-label text-label-sm text-on-surface-variant">Asset</span>
              <span className="col-span-4 text-right font-label text-label-sm text-on-surface-variant">
                Balance
              </span>
              <span className="col-span-3 text-right font-label text-label-sm text-on-surface-variant">
                USD Value
              </span>
            </div>

            {holdings.map((h) => {
              const usdVal = getUsdValue(h.symbol, h.balance, h.fixedUsdPrice);
              return (
                <div key={h.symbol} className="grid grid-cols-12 items-center px-gutter-lg py-gutter-md">
                  <div className="col-span-5 flex items-center gap-gutter-sm">
                    <AssetLogo symbol={h.symbol} size={32} />
                    <div className="flex items-center gap-gutter-sm">
                      <span className="font-label text-label-lg text-on-surface">{h.symbol}</span>
                      <span className="font-label text-label-sm text-on-surface-variant">{h.name}</span>
                    </div>
                  </div>
                  <div className="col-span-4 text-right">
                    <span className="font-mono text-mono-md text-on-surface tabular-nums">
                      {h.balance.toLocaleString('en-US', {
                        minimumFractionDigits: h.decimals,
                        maximumFractionDigits: h.decimals,
                      })}
                    </span>
                  </div>
                  <div className="col-span-3 text-right">
                    <span className="font-mono text-mono-md text-on-surface-variant tabular-nums">
                      {formatMoney(usdVal)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
};
