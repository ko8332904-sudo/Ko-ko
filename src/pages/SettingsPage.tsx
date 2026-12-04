import React, { useState } from 'react';
import { useVoltex } from '../context/VoltexContext';
import { TopBar } from '../components/TopBar';
import { UserSettings } from '../types/voltex';

export const SettingsPage: React.FC = () => {
  const { currentUser, settings, updateSettings, navigate, logoutUser } = useVoltex();
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordSaved, setPasswordSaved] = useState(false);

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordSaved(true);
    window.setTimeout(() => {
      setPasswordSaved(false);
      setShowPasswordModal(false);
    }, 1400);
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
        {/* Left Column: Profile Identity & Session (4 cols) */}
        <div className="lg:col-span-4 flex flex-col gap-gutter-lg">
          <section
            aria-label="Profile"
            className="bg-surface-container border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-lg"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-gutter-md min-w-0">
                <div className="w-12 h-12 rounded-md bg-primary text-on-primary font-headline text-title-md flex items-center justify-center shrink-0">
                  <span>
                    {(currentUser?.name || 'U')
                      .split(/\s+/)
                      .filter(Boolean)
                      .slice(0, 2)
                      .map((w) => w[0]?.toUpperCase())
                      .join('') || 'U'}
                  </span>
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="font-title text-title-md text-on-surface truncate">{currentUser?.name ?? 'User'}</span>
                  <span className="font-body text-body-md text-on-surface-variant truncate">
                    {currentUser?.email ?? ''}
                  </span>
                </div>
              </div>
              <span className="font-label text-label-sm text-success bg-surface-container-high border border-outline px-gutter-sm py-gutter-xs rounded-full shrink-0">
                {currentUser?.active ? 'Verified' : 'Frozen'}
              </span>
            </div>

            <div className="border-t border-outline pt-gutter-md flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-on-surface-variant">Account ID</span>
                <span className="font-mono text-mono-md text-on-surface">{currentUser?.id ?? 'VTX-NEW'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-on-surface-variant">Security Tier</span>
                <span className="font-label text-label-md text-primary-text">
                  {settings.twoFactorEnabled ? 'Level 2 · 2FA Active' : 'Level 1 · Standard'}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              <button
                type="button"
                onClick={logoutUser}
                className="w-full bg-surface-container-high border border-outline text-error font-label text-label-lg py-gutter-md px-gutter-lg rounded text-center hover:border-outline-variant transition-colors"
              >
                Log Out
              </button>
            </div>
          </section>
        </div>

        {/* Right Column: Security & Preferences (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-gutter-lg">
          <div className="flex items-center justify-between">
            <h1 className="font-headline text-headline-lg text-on-surface">Account Settings</h1>
          </div>

          {/* Security Group */}
          <section aria-label="Security settings" className="flex flex-col gap-gutter-sm">
            <h2 className="font-label text-label-md text-on-surface-variant">Security</h2>
            <div className="bg-surface-container border border-outline rounded-md divide-y divide-outline">
              <div className="flex items-center justify-between px-gutter-lg py-gutter-md">
                <div className="flex items-center gap-gutter-sm">
                  <span aria-hidden="true" className="material-symbols-outlined text-primary-text text-[20px]">
                    verified_user
                  </span>
                  <div className="flex flex-col">
                    <span className="font-label text-label-md text-on-surface">Two-Factor Auth (2FA)</span>
                    <span className="font-label text-label-sm text-on-surface-variant">
                      {settings.twoFactorEnabled ? 'Authenticator app enabled' : 'Authenticator app disabled'}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.twoFactorEnabled}
                  aria-label="Toggle Two-Factor Auth"
                  onClick={() => updateSettings({ twoFactorEnabled: !settings.twoFactorEnabled })}
                  className={
                    settings.twoFactorEnabled
                      ? 'w-11 h-6 rounded-full bg-primary p-gutter-xs flex items-center justify-end transition-colors'
                      : 'w-11 h-6 rounded-full bg-surface-container-high border border-outline p-gutter-xs flex items-center justify-start transition-colors'
                  }
                >
                  <span className="w-4 h-4 rounded-full bg-on-primary" />
                </button>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setShowPasswordModal((s) => !s)}
                  className="w-full flex items-center justify-between px-gutter-lg py-gutter-md hover:bg-surface-container-high transition-colors"
                >
                  <div className="flex items-center gap-gutter-sm">
                    <span aria-hidden="true" className="material-symbols-outlined text-on-surface-variant text-[20px]">
                      lock_reset
                    </span>
                    <span className="font-label text-label-md text-on-surface">Change Password</span>
                  </div>
                  <span aria-hidden="true" className="material-symbols-outlined text-on-surface-variant text-[20px]">
                    {showPasswordModal ? 'expand_less' : 'chevron_right'}
                  </span>
                </button>

                {showPasswordModal && (
                  <form
                    onSubmit={handlePasswordSubmit}
                    className="px-gutter-lg pb-gutter-md pt-gutter-xs flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-sm bg-surface-container-high/40"
                  >
                    <input
                      type="password"
                      placeholder="Current password"
                      required
                      className="flex-1 bg-surface-container-high border border-outline rounded text-on-surface font-body text-body-md py-gutter-xs px-gutter-sm focus:border-primary focus:ring-0 focus:outline-none"
                    />
                    <input
                      type="password"
                      placeholder="New password"
                      required
                      className="flex-1 bg-surface-container-high border border-outline rounded text-on-surface font-body text-body-md py-gutter-xs px-gutter-sm focus:border-primary focus:ring-0 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="bg-primary text-on-primary font-label text-label-sm px-gutter-md py-gutter-sm rounded hover:bg-primary-container transition-colors whitespace-nowrap"
                    >
                      {passwordSaved ? 'Updated' : 'Update'}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </section>

          {/* Preferences Group */}
          <section aria-label="Preferences" className="flex flex-col gap-gutter-sm">
            <h2 className="font-label text-label-md text-on-surface-variant">Preferences</h2>
            <div className="bg-surface-container border border-outline rounded-md divide-y divide-outline">
              <div className="flex items-center justify-between px-gutter-lg py-gutter-md">
                <div className="flex items-center gap-gutter-sm">
                  <span aria-hidden="true" className="material-symbols-outlined text-on-surface-variant text-[20px]">
                    payments
                  </span>
                  <span className="font-label text-label-md text-on-surface">Display Currency</span>
                </div>
                <select
                  aria-label="Display Currency"
                  value={settings.displayCurrency}
                  onChange={(e) =>
                    updateSettings({ displayCurrency: e.target.value as UserSettings['displayCurrency'] })
                  }
                  className="bg-transparent border border-outline rounded px-2 py-1 font-mono text-mono-md text-primary-text focus:border-primary focus:ring-0 focus:outline-none cursor-pointer"
                >
                  <option value="USD ($)" className="bg-surface-container text-on-surface">
                    USD ($)
                  </option>
                  <option value="EUR (€)" className="bg-surface-container text-on-surface">
                    EUR (€)
                  </option>
                  <option value="MMK (K)" className="bg-surface-container text-on-surface">
                    MMK (K)
                  </option>
                </select>
              </div>

              <div className="flex items-center justify-between px-gutter-lg py-gutter-md">
                <div className="flex items-center gap-gutter-sm">
                  <span aria-hidden="true" className="material-symbols-outlined text-on-surface-variant text-[20px]">
                    language
                  </span>
                  <span className="font-label text-label-md text-on-surface">Language</span>
                </div>
                <select
                  aria-label="Language"
                  value={settings.language}
                  onChange={(e) => updateSettings({ language: e.target.value })}
                  className="bg-transparent border border-outline rounded px-2 py-1 font-label text-label-md text-primary-text focus:border-primary focus:ring-0 focus:outline-none cursor-pointer"
                >
                  <option value="English" className="bg-surface-container text-on-surface">
                    English (100)
                  </option>
                  <option value="Myanmar" className="bg-surface-container text-on-surface">
                    Myanmar
                  </option>
                  <option value="Chinese" className="bg-surface-container text-on-surface">
                    Chinese
                  </option>
                  <option value="Japanese" className="bg-surface-container text-on-surface">
                    Japanese
                  </option>
                </select>
              </div>

              <div className="flex items-center justify-between px-gutter-lg py-gutter-md">
                <div className="flex items-center gap-gutter-sm">
                  <span aria-hidden="true" className="material-symbols-outlined text-on-surface-variant text-[20px]">
                    notifications_active
                  </span>
                  <span className="font-label text-label-md text-on-surface">Price Alerts</span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.priceAlertsEnabled}
                  aria-label="Toggle Price Alerts"
                  onClick={() => updateSettings({ priceAlertsEnabled: !settings.priceAlertsEnabled })}
                  className={
                    settings.priceAlertsEnabled
                      ? 'w-11 h-6 rounded-full bg-primary p-gutter-xs flex items-center justify-end transition-colors'
                      : 'w-11 h-6 rounded-full bg-surface-container-high border border-outline p-gutter-xs flex items-center justify-start transition-colors'
                  }
                >
                  <span className="w-4 h-4 rounded-full bg-on-primary" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => navigate('support')}
                className="w-full flex items-center justify-between px-gutter-lg py-gutter-md hover:bg-surface-container-high transition-colors"
              >
                <div className="flex items-center gap-gutter-sm">
                  <span aria-hidden="true" className="material-symbols-outlined text-primary-text text-[20px]">
                    support_agent
                  </span>
                  <span className="font-label text-label-md text-on-surface">Online Customer Service</span>
                </div>
                <div className="flex items-center gap-gutter-xs">
                  <span className="font-label text-label-sm text-success">24/7</span>
                  <span aria-hidden="true" className="material-symbols-outlined text-on-surface-variant text-[20px]">
                    chevron_right
                  </span>
                </div>
              </button>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};
