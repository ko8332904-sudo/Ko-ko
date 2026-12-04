import React, { useEffect, useRef, useState } from 'react';
import { useVoltex } from '../context/VoltexContext';
import { PageRoute } from '../types/voltex';

interface TopBarProps {
  variant?: 'default' | 'wallet-sub' | 'admin';
}

export const VoltexLogo: React.FC<{ size?: number }> = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Voltex">
    <path d="M8 9L18 28L28 9H22.2L18 17.6L13.8 9H8Z" fill="#7F33FF" />
    <path d="M15.2 9L18 14.8L20.8 9H15.2Z" fill="#FFFFFF" />
  </svg>
);

export const TopBar: React.FC<TopBarProps> = ({ variant = 'default' }) => {
  const { route, navigate, logoutUser, currentUser } = useVoltex();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navItems: { label: string; target: PageRoute }[] = [
    { label: 'Home', target: 'home' },
    { label: 'Markets', target: 'markets' },
    { label: 'Trade', target: 'trade' },
    { label: 'Wallet', target: 'wallet' },
    { label: 'Support', target: 'support' },
  ];

  const isNavActive = (target: PageRoute) => {
    if (target === 'wallet' && (route === 'wallet' || route === 'deposit' || route === 'withdraw')) {
      return true;
    }
    return route === target;
  };

  if (variant === 'admin') {
    return (
      <header className="relative z-20 w-full border-b border-outline bg-surface">
        <div className="max-w-[1280px] mx-auto px-4 md:px-gutter-xl py-gutter-md flex items-center justify-between gap-4">
          <div className="flex items-center gap-gutter-md">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="w-9 h-9 rounded bg-surface-container border border-outline flex items-center justify-center shrink-0 hover:border-outline-variant transition-colors"
              aria-label="Voltex Home"
            >
              <VoltexLogo size={20} />
            </button>
            <h1 className="font-title text-title-md text-on-surface whitespace-nowrap">Voltex Admin Panel</h1>
            <span className="font-mono text-label-sm text-primary-text bg-surface-container border border-outline px-gutter-sm py-gutter-xs rounded-full whitespace-nowrap">
              ADMIN
            </span>
          </div>

          <div className="flex items-center gap-gutter-lg">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="font-label text-label-md text-primary-text hover:underline whitespace-nowrap shrink-0"
            >
              Trading Desk
            </button>
            <button
              type="button"
              onClick={logoutUser}
              className="font-label text-label-md text-on-surface-variant hover:text-on-surface whitespace-nowrap shrink-0 transition-colors"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="relative z-20 w-full border-b border-outline bg-surface">
      <div className="max-w-[1280px] mx-auto px-4 md:px-gutter-xl py-gutter-md flex items-center justify-between gap-4">
        <div className="flex items-center gap-4 md:gap-gutter-xl overflow-x-auto">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="flex items-center gap-gutter-sm shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
          >
            <div className="w-9 h-9 rounded bg-surface-container border border-outline flex items-center justify-center shrink-0">
              <VoltexLogo size={20} />
            </div>
            <span className="font-title text-title-md text-on-surface whitespace-nowrap">Voltex</span>
          </button>

          <nav aria-label="Primary navigation" className="flex items-center gap-4 md:gap-gutter-lg">
            {navItems.map((item) => {
              const active = isNavActive(item.target);
              return (
                <button
                  key={item.target}
                  type="button"
                  onClick={() => navigate(item.target)}
                  aria-current={active ? 'page' : undefined}
                  className={`font-label text-label-md whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    active ? 'text-primary-text' : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {variant === 'wallet-sub' ? (
          <button
            type="button"
            onClick={() => navigate('wallet')}
            className="font-label text-label-md text-primary-text hover:underline whitespace-nowrap shrink-0"
          >
            Back to Wallet
          </button>
        ) : (
          <div className="flex items-center gap-gutter-sm shrink-0">
            <div className="hidden sm:flex items-center gap-gutter-xs bg-surface-container border border-outline px-gutter-sm py-gutter-xs rounded-full">
              <span aria-hidden="true" className="w-2 h-2 rounded-full bg-success" />
              <span className="font-mono text-label-sm text-success">
                {route === 'support' ? 'ONLINE' : 'LIVE'}
              </span>
            </div>

            <button
              type="button"
              onClick={() => navigate('settings')}
              aria-label="Settings"
              aria-current={route === 'settings' ? 'page' : undefined}
              className={`w-9 h-9 rounded bg-surface-container border inline-flex items-center justify-center transition-colors duration-150 ${
                route === 'settings'
                  ? 'border-primary text-primary-text'
                  : 'border-outline text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">settings</span>
            </button>

            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                aria-label="Account profile"
                aria-expanded={menuOpen}
                className="w-9 h-9 rounded bg-primary text-on-primary font-label text-label-md inline-flex items-center justify-center hover:bg-primary-container transition-colors"
              >
                <span>
                  {(currentUser?.name || 'U')
                    .split(/\s+/)
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((w) => w[0]?.toUpperCase())
                    .join('') || 'U'}
                </span>
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-surface-container border border-outline-variant rounded-md shadow-xl py-2 z-50">
                  <div className="px-4 py-2 border-b border-outline">
                    <p className="font-title text-label-lg text-on-surface truncate">{currentUser?.name ?? 'User'}</p>
                    <p className="font-mono text-label-sm text-on-surface-variant truncate">{currentUser?.id ?? 'VTX-NEW'} · Verified</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      navigate('settings');
                    }}
                    className="w-full px-4 py-2 text-left font-label text-label-md text-on-surface hover:bg-surface-container-high flex items-center gap-2 transition-colors"
                  >
                    <span className="material-symbols-outlined text-[18px] text-on-surface-variant">manage_accounts</span>
                    <span>Account Settings</span>
                  </button>
                  <div className="my-1 border-t border-outline" />
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      logoutUser();
                    }}
                    className="w-full px-4 py-2 text-left font-label text-label-md text-error hover:bg-surface-container-high flex items-center gap-2 transition-colors"
                  >
                    <span className="material-symbols-outlined text-[18px]">logout</span>
                    <span>Log Out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
