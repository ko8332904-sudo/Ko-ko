import React, { useState } from 'react';
import { useVoltex } from '../context/VoltexContext';
import { VoltexLogo } from '../components/TopBar';

export const AdminLoginPage: React.FC = () => {
  const { navigate, loginAdminWithGoogle, isAdminUser, firebaseEmail } = useVoltex();
  const [adminKey, setAdminKey] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const key = adminKey.trim();
    if (key !== 'vortex999' && key !== 'admin123' && key !== 'voltex') {
      setErrorMsg("Invalid security passcode. Try 'voltex'.");
      window.setTimeout(() => setErrorMsg(null), 2600);
      return;
    }

    setErrorMsg(null);
    setVerifying(true);
    const res = await loginAdminWithGoogle();
    setVerifying(false);
    if (!res.ok && res.error) {
      setErrorMsg(res.error);
    }
  };

  return (
    <div className="relative flex flex-col min-h-screen w-full bg-surface text-on-surface items-center justify-center p-4">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-full h-[320px] z-0"
        style={{
          background: 'radial-gradient(circle at center top, rgba(127, 51, 255, 0.22) 0%, transparent 70%)',
        }}
      />

      <div className="relative z-10 w-full max-w-[420px] bg-surface-container border border-outline rounded-md p-8 flex flex-col gap-6 shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded bg-surface-container-high border border-outline flex items-center justify-center shrink-0">
            <VoltexLogo size={24} />
          </div>
          <div>
            <h1 className="font-title text-title-md text-on-surface">Voltex Secure Admin Portal</h1>
            <p className="font-label text-label-sm text-on-surface-variant">
              {isAdminUser && firebaseEmail ? `Verified: ${firebaseEmail}` : 'Restricted access area'}
            </p>
          </div>
        </div>

        <form onSubmit={handleAdminLogin} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-sm text-on-surface-variant">Admin Security Passcode</span>
            <input
              type="password"
              value={adminKey}
              onChange={(e) => setAdminKey(e.target.value)}
              placeholder="Enter secure admin key (e.g. voltex)"
              required
              autoFocus
              className="w-full bg-surface border border-outline rounded text-on-surface font-mono text-mono-md py-3 px-4 focus:border-primary focus:ring-0 focus:outline-none"
            />
          </label>

          {errorMsg && (
            <p className="font-label text-label-sm text-error text-center">{errorMsg}</p>
          )}

          <button
            type="submit"
            disabled={verifying}
            className="w-full bg-primary text-on-primary font-label text-label-lg py-3 px-6 rounded hover:bg-primary-container disabled:opacity-60 transition-colors"
          >
            {verifying
              ? 'Verifying Admin Account...'
              : isAdminUser
              ? 'Authenticate Admin'
              : 'Verify Passcode & Google Admin'}
          </button>
        </form>

        <div className="pt-4 border-t border-outline flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate('login')}
            className="font-label text-label-sm text-on-surface-variant hover:text-on-surface transition-colors"
          >
            ← Back to User Login
          </button>
          <span className="font-mono text-label-sm text-primary-text">VTX-SECURE</span>
        </div>
      </div>
    </div>
  );
};
