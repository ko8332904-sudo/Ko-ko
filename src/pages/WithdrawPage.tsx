import React, { useState } from 'react';
import { formatMoney, useVoltex } from '../context/VoltexContext';
import { TopBar } from '../components/TopBar';

interface WithdrawNetwork {
  code: 'TRC20' | 'ERC20' | 'BEP20';
  fee: number;
}

const WITHDRAW_NETWORKS: WithdrawNetwork[] = [
  { code: 'TRC20', fee: 1.0 },
  { code: 'ERC20', fee: 4.5 },
  { code: 'BEP20', fee: 0.5 },
];

export const WithdrawPage: React.FC = () => {
  const { usdtBalance, submitWithdrawal } = useVoltex();
  const [selectedNet, setSelectedNet] = useState<'TRC20' | 'ERC20' | 'BEP20'>('TRC20');
  const [address, setAddress] = useState('');
  const [amount, setAmount] = useState('500.00');
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);

  const activeNet = WITHDRAW_NETWORKS.find((n) => n.code === selectedNet) ?? WITHDRAW_NETWORKS[0];
  const parsedAmt = parseFloat(amount) || 0;
  const receiveAmt = Math.max(0, parsedAmt - activeNet.fee);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = submitWithdrawal(parsedAmt, activeNet.code, activeNet.fee, address);
    setStatus({ ok: res.ok, text: res.message });
    if (res.ok) {
      setAddress('');
    }
    window.setTimeout(() => setStatus(null), 3500);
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

      <TopBar variant="wallet-sub" />

      <main className="relative z-10 flex-1 w-full max-w-[1280px] mx-auto px-4 md:px-gutter-xl py-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        {/* Left (7 cols): Withdraw Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-surface-container border border-outline rounded-md p-gutter-xl flex flex-col gap-gutter-md"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="font-headline text-headline-lg text-on-surface">Withdraw USDT</h1>
            <span className="font-mono text-mono-md text-on-surface-variant tabular-nums">
              Avail: {formatMoney(usdtBalance, 2, '')} USDT
            </span>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface-variant">Network</span>
            <div className="grid grid-cols-3 gap-gutter-sm">
              {WITHDRAW_NETWORKS.map((net) => {
                const active = net.code === selectedNet;
                return (
                  <button
                    key={net.code}
                    type="button"
                    onClick={() => setSelectedNet(net.code)}
                    className={
                      active
                        ? 'bg-primary text-on-primary font-label text-label-md py-gutter-sm rounded transition-colors duration-150'
                        : 'bg-surface-container-high border border-outline text-on-surface-variant hover:text-on-surface font-label text-label-md py-gutter-sm rounded transition-colors duration-150'
                    }
                  >
                    {net.code}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface-variant">Destination Address</span>
            <div className="flex items-center bg-surface-container-high border border-outline rounded px-gutter-md focus-within:border-primary">
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Paste destination wallet address"
                required
                className="flex-1 bg-transparent border-none text-on-surface placeholder-on-surface-variant font-mono text-mono-md py-gutter-md pr-gutter-sm focus:ring-0 focus:outline-none"
              />
              <span aria-hidden="true" className="material-symbols-outlined text-on-surface-variant text-[20px] shrink-0">
                qr_code_scanner
              </span>
            </div>
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface-variant">Amount</span>
            <div className="flex items-center bg-surface-container-high border border-outline rounded px-gutter-md focus-within:border-primary">
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                min="10"
                step="0.01"
                required
                className="flex-1 bg-transparent border-none text-on-surface placeholder-on-surface-variant font-mono text-mono-md py-gutter-md pr-gutter-sm tabular-nums focus:ring-0 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setAmount(usdtBalance.toFixed(2))}
                className="font-label text-label-md text-primary-text hover:underline shrink-0"
              >
                Max
              </button>
            </div>
          </label>

          <button
            type="submit"
            className="w-full mt-gutter-sm bg-primary text-on-primary font-label text-label-lg py-gutter-md px-gutter-lg rounded transition-colors duration-150 hover:bg-primary-container"
          >
            Withdraw USDT
          </button>

          {status && (
            <p className={`font-label text-label-sm text-center ${status.ok ? 'text-success' : 'text-error'}`}>
              {status.text}
            </p>
          )}
        </form>

        {/* Right (5 cols): Fee Summary */}
        <aside
          aria-label="Withdrawal summary"
          className="lg:col-span-5 bg-surface-container border border-outline rounded-md p-gutter-xl flex flex-col gap-gutter-md"
        >
          <h2 className="font-title text-title-md text-on-surface">Summary</h2>
          <div className="flex items-center justify-between">
            <span className="font-label text-label-sm text-on-surface-variant">Spot Wallet</span>
            <span className="font-mono text-mono-md text-on-surface tabular-nums">
              {formatMoney(usdtBalance, 2, '')} USDT
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="font-label text-label-sm text-on-surface-variant">Network Fee</span>
            <span className="font-mono text-mono-md text-on-surface tabular-nums">
              {activeNet.fee.toFixed(2)} USDT
            </span>
          </div>
          <div className="border-t border-outline pt-gutter-md flex items-center justify-between">
            <span className="font-label text-label-md text-on-surface-variant">You Receive</span>
            <span className="font-headline text-headline-lg text-primary-text tabular-nums">
              {formatMoney(receiveAmt, 2, '')} USDT
            </span>
          </div>
        </aside>
      </main>
    </div>
  );
};
