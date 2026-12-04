import React, { useState } from 'react';
import { formatMoney, useVoltex } from '../context/VoltexContext';
import { VoltexLogo } from '../components/TopBar';
import { AssetLogo } from '../components/AssetLogo';

export const LoginPage: React.FC = () => {
  const { markets, loginUser } = useVoltex();
  const [mode, setMode] = useState<'login' | 'signup' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const highlightIds = ['btc-usdt', 'eth-usdt', 'xau-usd'];
  const highlightMarkets = markets.filter((m) => highlightIds.includes(m.id));

  const runGoogleAuth = async (emailHint?: string, name?: string, isSignup = false) => {
    setSubmitting(true);
    setNotice(null);
    const res = await loginUser(emailHint, name, isSignup);
    setSubmitting(false);
    if (!res.ok && res.error) {
      setNotice({ ok: false, text: res.error });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'forgot') {
      setNotice({ ok: true, text: `Password reset link sent to ${email || 'your email'}.` });
      return;
    }
    if (mode === 'signup') {
      const cleanName = fullName.trim() || email.split('@')[0] || 'New User';
      await runGoogleAuth(email.trim(), cleanName, true);
      return;
    }
    await runGoogleAuth(email.trim(), undefined, false);
  };

  return (
    <div className="relative flex flex-col min-h-screen w-full bg-surface text-on-surface overflow-x-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-full h-[340px] z-0"
        style={{
          background: 'radial-gradient(circle at center top, rgba(127, 51, 255, 0.24) 0%, transparent 70%)',
        }}
      />

      <main className="relative z-10 flex-1 w-full max-w-[1280px] mx-auto px-6 md:px-gutter-xl py-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
        {/* Left Column: Brand & Platform Highlights */}
        <section aria-label="Voltex overview" className="lg:col-span-6 flex flex-col gap-gutter-xl lg:pr-gutter-lg">
          <div className="flex items-center gap-gutter-md">
            <div className="w-14 h-14 rounded-lg bg-surface-container border border-outline flex items-center justify-center shrink-0">
              <VoltexLogo size={32} />
            </div>
            <span className="font-title text-title-md text-on-surface">Voltex</span>
          </div>

          <div className="flex flex-col gap-gutter-md">
            <h1 className="font-headline text-headline-lg text-on-surface text-balance">
              Trade Crypto, Stocks &amp; Forex on One Unified Desk
            </h1>
            <p className="font-body text-body-lg text-on-surface-variant text-pretty">
              Access real-time liquidity, instant USDT deposits across TRC20, ERC20, and BEP20, and 24/7 live customer support.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
            {highlightMarkets.map((m) => (
              <div
                key={m.id}
                className="bg-surface-container border border-outline rounded-md p-gutter-md flex flex-col gap-gutter-xs"
              >
                <div className="flex items-center gap-gutter-xs">
                  <AssetLogo symbol={m.base} size={20} />
                  <span className="font-label text-label-sm text-on-surface-variant">{m.pair}</span>
                </div>
                <span className="font-mono text-mono-md text-on-surface tabular-nums">
                  {formatMoney(m.price, m.decimals, m.prefix)}
                </span>
                <span
                  className={`font-mono text-label-sm tabular-nums ${
                    m.change >= 0 ? 'text-success' : 'text-error'
                  }`}
                >
                  {m.change >= 0 ? '+' : ''}
                  {m.change.toFixed(2)}%
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Right Column: Login Card */}
        <section aria-label="Sign in" className="lg:col-span-6 flex justify-center">
          <div className="w-full max-w-[460px] bg-surface-container border border-outline rounded-md p-gutter-xl flex flex-col">
            <header className="flex flex-col gap-gutter-xs mb-gutter-xl">
              <h2 className="font-headline text-headline-lg text-on-surface">
                {mode === 'login' ? 'Welcome Back' : mode === 'signup' ? 'Create Account' : 'Reset Password'}
              </h2>
              <p className="font-body text-body-md text-on-surface-variant">
                {mode === 'login'
                  ? 'Login to access your account'
                  : mode === 'signup'
                  ? 'Open your unified multi-asset trading desk'
                  : 'Enter your Gmail to receive a recovery link'}
              </p>
            </header>

            <form className="flex flex-col gap-gutter-md" onSubmit={handleSubmit}>
              {mode === 'signup' && (
                <label className="block w-full">
                  <span className="sr-only font-label text-label-md">Full Name</span>
                  <div className="flex items-center bg-surface border border-outline rounded px-gutter-md transition-colors duration-150 focus-within:border-primary">
                    <span aria-hidden="true" className="material-symbols-outlined text-on-surface-variant text-[22px] shrink-0">
                      person
                    </span>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Full Name (e.g. Mg Mg)"
                      required
                      className="flex-1 bg-transparent border-none text-on-surface placeholder-on-surface-variant font-body text-body-lg py-gutter-md px-gutter-sm focus:ring-0 focus:outline-none"
                    />
                  </div>
                </label>
              )}

              <label className="block w-full">
                <span className="sr-only font-label text-label-md">Gmail</span>
                <div className="flex items-center bg-surface border border-outline rounded px-gutter-md transition-colors duration-150 focus-within:border-primary">
                  <span aria-hidden="true" className="material-symbols-outlined text-on-surface-variant text-[22px] shrink-0">
                    mail
                  </span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Gmail"
                    inputMode="email"
                    required
                    className="flex-1 bg-transparent border-none text-on-surface placeholder-on-surface-variant font-body text-body-lg py-gutter-md px-gutter-sm focus:ring-0 focus:outline-none"
                  />
                </div>
              </label>

              {mode !== 'forgot' && (
                <label className="block w-full">
                  <span className="sr-only font-label text-label-md">Password</span>
                  <div className="flex items-center bg-surface border border-outline rounded px-gutter-md transition-colors duration-150 focus-within:border-primary">
                    <span aria-hidden="true" className="material-symbols-outlined text-on-surface-variant text-[22px] shrink-0">
                      lock
                    </span>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Password"
                      autoComplete="current-password"
                      className="flex-1 bg-transparent border-none text-on-surface placeholder-on-surface-variant font-body text-body-lg py-gutter-md px-gutter-sm focus:ring-0 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="text-on-surface-variant hover:text-on-surface p-gutter-xs inline-flex items-center justify-center transition-colors focus-visible:outline-none"
                    >
                      <span className="material-symbols-outlined text-[22px]">
                        {showPassword ? 'visibility' : 'visibility_off'}
                      </span>
                    </button>
                  </div>
                </label>
              )}

              <div className="flex justify-end pt-gutter-xs pb-gutter-sm">
                {mode === 'login' ? (
                  <button
                    type="button"
                    onClick={() => {
                      setNotice(null);
                      setMode('forgot');
                    }}
                    className="font-label text-label-md text-on-surface-variant hover:text-on-surface transition-colors"
                  >
                    Forgot Password?
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setNotice(null);
                      setMode('login');
                    }}
                    className="font-label text-label-md text-primary-text hover:underline"
                  >
                    Back to Login
                  </button>
                )}
              </div>

              {notice && (
                <p className={`font-label text-label-sm text-center ${notice.ok ? 'text-success' : 'text-error'}`}>
                  {notice.text}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-primary text-on-primary font-label text-label-lg py-gutter-md px-gutter-lg rounded transition-colors duration-150 hover:bg-primary-container disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface active:opacity-90"
              >
                {submitting
                  ? 'Connecting...'
                  : mode === 'login'
                  ? 'Login'
                  : mode === 'signup'
                  ? 'Create Account & Start'
                  : 'Send Reset Link'}
              </button>
            </form>

            {mode !== 'forgot' && (
              <>
                <div className="flex items-center gap-gutter-md my-gutter-lg">
                  <div className="flex-1 h-px bg-outline" />
                  <span className="font-body text-body-md text-on-surface-variant">or</span>
                  <div className="flex-1 h-px bg-outline" />
                </div>

                <button
                  type="button"
                  disabled={submitting}
                  onClick={async () => {
                    const cleanName = fullName.trim() || email.trim().split('@')[0] || '';
                    await runGoogleAuth(email.trim() || undefined, cleanName || undefined, mode === 'signup');
                  }}
                  className="w-full bg-secondary text-on-secondary font-label text-label-lg py-gutter-md px-gutter-lg rounded flex items-center justify-center gap-gutter-sm transition-opacity duration-150 hover:opacity-90 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2 focus-visible:ring-offset-surface active:opacity-80"
                >
                  <span aria-hidden="true" className="inline-flex items-center justify-center">
                    <svg width="20" height="20" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                    </svg>
                  </span>
                  <span>Continue with Google</span>
                </button>
              </>
            )}

            <div className="flex items-center justify-center mt-gutter-lg pt-gutter-md border-t border-outline">
              <p className="font-body text-body-md text-on-surface-variant">
                {mode === 'login' ? "Don't have an account?" : 'Already have an account?'}
                <button
                  type="button"
                  onClick={() => {
                    setNotice(null);
                    setMode(mode === 'login' ? 'signup' : 'login');
                  }}
                  className="font-label text-label-lg text-primary-text hover:underline ml-gutter-xs"
                >
                  {mode === 'login' ? 'Sign Up' : 'Login'}
                </button>
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
