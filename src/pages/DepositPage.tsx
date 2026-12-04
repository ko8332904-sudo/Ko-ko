import React, { useState } from 'react';
import { useVoltex } from '../context/VoltexContext';
import { TopBar } from '../components/TopBar';
import { QrCodeSvg } from '../components/QrCodeSvg';

interface NetworkOption {
  code: 'TRC20' | 'ERC20' | 'BEP20';
  label: string;
  address: string;
}

const NETWORKS: NetworkOption[] = [
  {
    code: 'TRC20',
    label: 'Tron (TRC20)',
    address: 'TSkEkdSAhxa26LqjPwrxYyDZJdJoSwShBP',
  },
  {
    code: 'ERC20',
    label: 'Ethereum (ERC20)',
    address: '0x1df6a16681ccaa492278ee6e88b8f3d2544729b8',
  },
  {
    code: 'BEP20',
    label: 'BNB Smart Chain (BEP20)',
    address: '0x1df6a16681ccaa492278ee6e88b8f3d2544729b8',
  },
];

export const DepositPage: React.FC = () => {
  const { submitDepositProof } = useVoltex();
  const [selectedCode, setSelectedCode] = useState<'TRC20' | 'ERC20' | 'BEP20'>('TRC20');
  const [copied, setCopied] = useState(false);
  const [amount, setAmount] = useState('');
  const [receiptName, setReceiptName] = useState<string>('');
  const [submitted, setSubmitted] = useState(false);

  const activeNet = NETWORKS.find((n) => n.code === selectedCode) ?? NETWORKS[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeNet.address);
    } catch {
      // Fallback silent when clipboard permission restricted
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleSubmitProof = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseFloat(amount);
    if (!Number.isFinite(num) || num < 10) return;
    submitDepositProof(num, activeNet.code, receiptName || undefined);
    setSubmitted(true);
    setAmount('');
    setReceiptName('');
    window.setTimeout(() => setSubmitted(false), 4000);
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
        {/* Left (6 cols): Network, QR & Address */}
        <section
          aria-label="Deposit address"
          className="lg:col-span-6 bg-surface-container border border-outline rounded-md p-gutter-xl flex flex-col gap-gutter-lg"
        >
          <div className="flex items-center justify-between">
            <h1 className="font-headline text-headline-lg text-on-surface">Deposit USDT</h1>
            <span className="font-label text-label-sm text-primary-text bg-surface-container-high border border-outline px-gutter-sm py-gutter-xs rounded-full">
              TetherUS
            </span>
          </div>

          <div className="grid grid-cols-3 gap-gutter-sm">
            {NETWORKS.map((net) => {
              const active = net.code === selectedCode;
              return (
                <button
                  key={net.code}
                  type="button"
                  onClick={() => setSelectedCode(net.code)}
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

          <div className="flex flex-col items-center gap-gutter-md">
            <div className="bg-secondary p-gutter-sm rounded-md overflow-hidden">
              <QrCodeSvg value={activeNet.address} size={192} />
            </div>

            <div className="w-full flex flex-col gap-gutter-xs text-center">
              <span className="font-label text-label-sm text-on-surface-variant">
                Wallet Address · {activeNet.label}
              </span>
              <p className="font-mono text-mono-md text-on-surface break-all bg-surface-container-high border border-outline rounded p-gutter-md">
                {activeNet.address}
              </p>
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className="w-full bg-primary text-on-primary font-label text-label-lg py-gutter-md px-gutter-lg rounded inline-flex items-center justify-center gap-gutter-sm transition-colors duration-150 hover:bg-primary-container"
            >
              <span aria-hidden="true" className="material-symbols-outlined text-[20px]">
                {copied ? 'check' : 'content_copy'}
              </span>
              <span>{copied ? 'Address Copied' : 'Copy Address'}</span>
            </button>
          </div>
        </section>

        {/* Right (6 cols): Details & Receipt Proof */}
        <div className="lg:col-span-6 flex flex-col gap-gutter-lg">
          <div className="bg-surface-container border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm text-on-surface-variant">Minimum Deposit</span>
              <span className="font-mono text-mono-md text-on-surface tabular-nums">10.00 USDT</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm text-on-surface-variant">Expected Arrival</span>
              <span className="font-label text-label-sm text-on-surface">~2 mins (1 confirmation)</span>
            </div>
          </div>

          <form
            onSubmit={handleSubmitProof}
            className="bg-surface-container border border-outline rounded-md p-gutter-xl flex flex-col gap-gutter-md"
          >
            <h2 className="font-title text-title-md text-on-surface">Submit Deposit Proof</h2>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant">Transfer Amount (USDT)</span>
              <input
                type="number"
                min="10"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="e.g. 500.00"
                required
                className="w-full bg-surface-container-high border border-outline rounded text-on-surface placeholder-on-surface-variant font-mono text-mono-md py-gutter-sm px-gutter-md tabular-nums focus:border-primary focus:ring-0 focus:outline-none"
              />
            </label>

            <label className="block w-full cursor-pointer">
              <span className="sr-only font-label text-label-md">Upload transfer receipt</span>
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) setReceiptName(file.name);
                }}
              />
              <div className="bg-surface-container-high border border-outline rounded p-gutter-md flex items-center justify-between hover:border-primary transition-colors">
                <div className="flex items-center gap-gutter-sm min-w-0">
                  <span aria-hidden="true" className="material-symbols-outlined text-primary-text text-[20px] shrink-0">
                    upload_file
                  </span>
                  <span
                    className={`font-body text-body-md truncate ${
                      receiptName ? 'text-on-surface' : 'text-on-surface-variant'
                    }`}
                  >
                    {receiptName || 'Upload Transfer Receipt'}
                  </span>
                </div>
                <span className="font-label text-label-sm text-primary-text shrink-0 ml-2">Browse</span>
              </div>
            </label>

            <button
              type="submit"
              className="w-full bg-primary text-on-primary font-label text-label-lg py-gutter-md px-gutter-lg rounded transition-colors duration-150 hover:bg-primary-container"
            >
              Submit Deposit
            </button>

            {submitted && (
              <p className="text-center font-label text-label-sm text-success">
                Deposit submitted · Pending admin review
              </p>
            )}
          </form>
        </div>
      </main>
    </div>
  );
};
