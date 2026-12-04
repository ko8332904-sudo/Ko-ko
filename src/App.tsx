/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { VoltexProvider, useVoltex } from './context/VoltexContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HomePage } from './pages/HomePage';
import { MarketsPage } from './pages/MarketsPage';
import { TradePage } from './pages/TradePage';
import { WalletPage } from './pages/WalletPage';
import { DepositPage } from './pages/DepositPage';
import { WithdrawPage } from './pages/WithdrawPage';
import { SupportPage } from './pages/SupportPage';
import { SettingsPage } from './pages/SettingsPage';
import { LoginPage } from './pages/LoginPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminPanelPage } from './pages/AdminPanelPage';

const VoltexRouter: React.FC = () => {
  const { route, authReady, isAuthenticated, isAdminUser } = useVoltex();

  if (!authReady) {
    return (
      <div className="min-h-screen w-full bg-surface text-on-surface flex items-center justify-center">
        <span className="font-label text-label-md text-on-surface-variant">Loading Voltex...</span>
      </div>
    );
  }

  if (route === 'admin') {
    return isAdminUser ? <AdminPanelPage /> : <AdminLoginPage />;
  }

  if (route === 'admin-login') {
    return <AdminLoginPage />;
  }

  if (!isAuthenticated && route !== 'login') {
    return <LoginPage />;
  }

  switch (route) {
    case 'login':
      return <LoginPage />;
    case 'markets':
      return <MarketsPage />;
    case 'trade':
      return <TradePage />;
    case 'wallet':
      return <WalletPage />;
    case 'deposit':
      return <DepositPage />;
    case 'withdraw':
      return <WithdrawPage />;
    case 'support':
      return <SupportPage />;
    case 'settings':
      return <SettingsPage />;
    case 'home':
    default:
      return <HomePage />;
  }
};

export default function App() {
  return (
    <ErrorBoundary>
      <VoltexProvider>
        <VoltexRouter />
      </VoltexProvider>
    </ErrorBoundary>
  );
}
