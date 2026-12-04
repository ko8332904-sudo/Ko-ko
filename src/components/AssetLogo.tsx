import React from 'react';

interface AssetLogoProps {
  symbol: string;
  size?: number;
  className?: string;
}

export const AssetLogo: React.FC<AssetLogoProps> = ({ symbol, size = 36, className = '' }) => {
  const code = symbol.toUpperCase();

  const renderSvg = () => {
    switch (code) {
      case 'BTC':
        return (
          <svg viewBox="0 0 36 36" className="w-full h-full">
            <circle cx="18" cy="18" r="18" fill="#F7931A" />
            <path
              d="M23.2 15.8c.3-2-1.2-3.1-3.3-3.8l.7-2.7-1.6-.4-.7 2.6c-.4-.1-.9-.2-1.3-.3l.7-2.6-1.6-.4-.7 2.7c-.3-.1-.7-.2-1-.2l-2.3-.6-.4 1.7s1.2.3 1.2.3c.7.2.8.6.8 1l-.8 3.2c0 .1.1.1.1.1l-.1 0-1.1 4.5c-.1.2-.3.5-.8.4 0 0-1.2-.3-1.2-.3l-.8 1.9 2.1.5c.4.1.8.2 1.2.3l-.7 2.7 1.6.4.7-2.7c.4.1.9.2 1.3.3l-.7 2.7 1.6.4.7-2.7c2.8.5 4.9.3 5.8-2.2.7-2.1 0-3.3-1.5-4.1 1.1-.3 1.9-1 2.1-2.5zm-3.8 5.3c-.5 2.1-4 1-5.1.7l.9-3.7c1.1.3 4.8.8 4.2 3zm.5-5.3c-.5 1.9-3.4.9-4.3.7l.8-3.3c1 .2 4 .7 3.5 2.6z"
              fill="#FFFFFF"
            />
          </svg>
        );

      case 'ETH':
        return (
          <svg viewBox="0 0 36 36" className="w-full h-full">
            <circle cx="18" cy="18" r="18" fill="#627EEA" />
            <polygon points="18,7 11.2,18.2 18,22.2 24.8,18.2" fill="#FFFFFF" fillOpacity="0.95" />
            <polygon points="18,7 18,22.2 24.8,18.2" fill="#E0E7FF" />
            <polygon points="18,23.6 11.2,19.6 18,29 24.8,19.6" fill="#FFFFFF" fillOpacity="0.95" />
            <polygon points="18,23.6 18,29 24.8,19.6" fill="#C7D2FE" />
          </svg>
        );

      case 'SOL':
        return (
          <svg viewBox="0 0 36 36" className="w-full h-full">
            <defs>
              <linearGradient id="solGrad" x1="0" y1="1" x2="1" y2="0">
                <stop offset="0%" stopColor="#9945FF" />
                <stop offset="50%" stopColor="#4F8DFD" />
                <stop offset="100%" stopColor="#14F195" />
              </linearGradient>
            </defs>
            <circle cx="18" cy="18" r="18" fill="#111118" />
            <path d="M11 22.8h12.2l2.1-2.5H13.1L11 22.8z" fill="url(#solGrad)" />
            <path d="M11 13.2h12.2l2.1 2.5H13.1L11 13.2z" fill="url(#solGrad)" />
            <path d="M25.3 18H13.1L11 15.5h12.2L25.3 18z" fill="url(#solGrad)" />
          </svg>
        );

      case 'XRP':
        return (
          <svg viewBox="0 0 36 36" className="w-full h-full">
            <circle cx="18" cy="18" r="18" fill="#181C24" />
            <path
              d="M11 11.5h2.9l4.1 4.1 4.1-4.1H25l-5.6 5.6a2 2 0 0 1-2.8 0L11 11.5zm0 13h2.9l4.1-4.1 4.1 4.1H25l-5.6-5.6a2 2 0 0 0-2.8 0L11 24.5z"
              fill="#FFFFFF"
            />
          </svg>
        );

      case 'BNB':
        return (
          <svg viewBox="0 0 36 36" className="w-full h-full">
            <circle cx="18" cy="18" r="18" fill="#F3BA2F" />
            <path
              d="M18 9.5l3.2 3.2-3.2 3.2-3.2-3.2L18 9.5zm-5.3 5.3l3.2 3.2-3.2 3.2-3.2-3.2 3.2-3.2zm10.6 0l3.2 3.2-3.2 3.2-3.2-3.2 3.2-3.2zM18 14.8l3.2 3.2-3.2 3.2-3.2-3.2 3.2-3.2zm0 5.3l3.2 3.2-3.2 3.2-3.2-3.2 3.2-3.2z"
              fill="#FFFFFF"
            />
          </svg>
        );

      case 'USDT':
        return (
          <svg viewBox="0 0 36 36" className="w-full h-full">
            <circle cx="18" cy="18" r="18" fill="#26A17B" />
            <path
              d="M19.8 16.6v-2.4h5.1v-3H11.1v3h5.1v2.4c-3.8.2-6.7.9-6.7 1.8s2.9 1.6 6.7 1.8v6.3h3.6v-6.3c3.8-.2 6.7-.9 6.7-1.8s-2.9-1.6-6.7-1.8zm-1.8 3c-3.2 0-5.8-.5-5.8-1.1 0-.5 1.9-.9 4.5-1.1v1.8c.4 0 .8.1 1.3.1s.9 0 1.3-.1v-1.8c2.6.2 4.5.6 4.5 1.1 0 .6-2.6 1.1-5.8 1.1z"
              fill="#FFFFFF"
            />
          </svg>
        );

      case 'AAPL':
        return (
          <svg viewBox="0 0 36 36" className="w-full h-full">
            <circle cx="18" cy="18" r="18" fill="#FFFFFF" />
            <path
              d="M22.8 18.8c0-2.5 2-3.7 2.1-3.8-1.1-1.7-2.9-1.9-3.5-1.9-1.5-.2-2.9.9-3.7.9-.8 0-2-.9-3.2-.8-1.7 0-3.2 1-4 2.4-1.7 3-.4 7.4 1.2 9.8.8 1.2 1.8 2.5 3.1 2.4 1.2-.1 1.7-.8 3.2-.8s1.9.8 3.2.8c1.3 0 2.2-1.2 3-2.4.9-1.4 1.3-2.7 1.3-2.8-.1 0-2.7-1-2.7-3.8zm-2.4-7.1c.7-.8 1.1-1.9 1-3-.9 0-2.1.6-2.8 1.5-.6.7-1.1 1.8-1 2.9 1.1.1 2.1-.6 2.8-1.4z"
              fill="#111115"
            />
          </svg>
        );

      case 'AMZN':
        return (
          <svg viewBox="0 0 36 36" className="w-full h-full">
            <circle cx="18" cy="18" r="18" fill="#FF9900" />
            <path
              d="M11 21.8c4.2 3.1 10.3 3.3 14.3.4.3-.2 0-.6-.3-.4-3.7 2-8.9 1.9-13.5-.4-.4-.2-.8.2-.5.4zm15.3-.9c-.4-.5-2.6-.2-3.6-.1-.3 0-.4-.2-.1-.4 1.8-1.2 4.7-.9 5-.4.3.5-.1 3.4-1.8 4.8-.3.2-.5.1-.4-.2.4-.9 1.3-3.2.9-3.7z"
              fill="#FFFFFF"
            />
            <path
              d="M21 17.5c0 .9 0 1.7-.5 2.4-.4.6-.9 1-1.6 1-.9 0-1.4-.7-1.4-1.7 0-2 1.8-2.3 3.5-2.3v.6zm2.4 5.7c-.2.1-.4.2-.6.1-.8-.7-1-1-1.4-1.7-1.4 1.4-2.3 1.8-4.1 1.8-2.1 0-3.7-1.3-3.7-3.8 0-2 1.1-3.4 2.6-4.1 1.3-.6 3.2-.7 4.6-.9v-.3c0-.6.1-1.4-.3-2-.3-.5-1-.7-1.5-.7-1.1 0-2 .5-2.3 1.6 0 .3-.2.5-.5.5l-2.6-.3c-.2-.1-.5-.2-.4-.6.6-3.1 3.4-4 5.9-4 1.3 0 3 .3 4 1.3 1.3 1.2 1.2 2.8 1.2 4.6v4.1c0 1.2.5 1.8 1 2.4.2.2.2.5 0 .7-.6.5-1.5 1.3-2 1.4z"
              fill="#FFFFFF"
            />
          </svg>
        );

      case 'XAU':
        return (
          <svg viewBox="0 0 36 36" className="w-full h-full">
            <circle cx="18" cy="18" r="18" fill="#F5B700" />
            <path d="M12 24h12l-1.5-4h-9L12 24z" fill="#FFF8DB" />
            <path d="M14.5 19h7l-1.3-3.5h-4.4L14.5 19z" fill="#FFFFFF" />
            <path d="M17.2 14h1.6l.8-2h-3.2l.8 2z" fill="#FFF8DB" />
          </svg>
        );

      case 'XAG':
        return (
          <svg viewBox="0 0 36 36" className="w-full h-full">
            <circle cx="18" cy="18" r="18" fill="#CBD5E1" />
            <path d="M11 23.5h14l-1.8-4.5H12.8L11 23.5z" fill="#475569" />
            <path d="M14 18h8l-1.4-4H15.4L14 18z" fill="#FFFFFF" />
          </svg>
        );

      case 'GOOGL':
        return (
          <svg viewBox="0 0 36 36" className="w-full h-full">
            <circle cx="18" cy="18" r="18" fill="#FFFFFF" />
            <path d="M27.6 18.2c0-.7-.1-1.4-.2-2H18v3.9h5.4c-.2 1.2-.9 2.3-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.4z" fill="#4285F4" />
            <path d="M18 28c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 .9-3.4.9-2.6 0-4.8-1.8-5.6-4.1H9.1v2.6C10.8 25.8 14.1 28 18 28z" fill="#34A853" />
            <path d="M12.4 19.9c-.2-.6-.3-1.2-.3-1.9s.1-1.3.3-1.9v-2.6H9.1C8.4 14.9 8 16.4 8 18s.4 3.1 1.1 4.5l3.3-2.6z" fill="#FBBC05" />
            <path d="M18 12c1.5 0 2.8.5 3.8 1.5l2.9-2.9C22.9 9 20.7 8 18 8c-3.9 0-7.2 2.2-8.9 5.5l3.3 2.6C13.2 13.8 15.4 12 18 12z" fill="#EA4335" />
          </svg>
        );

      case 'META':
        return (
          <svg viewBox="0 0 36 36" className="w-full h-full">
            <circle cx="18" cy="18" r="18" fill="#FFFFFF" />
            <path
              d="M12.7 23.2c-2.2 0-3.7-1.6-3.7-4.3 0-3.3 1.9-6.1 4.5-6.1 1.8 0 3 1.1 4.5 3.3 1.5-2.2 2.7-3.3 4.5-3.3 2.6 0 4.5 2.8 4.5 6.1 0 2.7-1.5 4.3-3.7 4.3-1.6 0-2.8-1-4.3-3.2l-1-1.5-1 1.5c-1.5 2.2-2.7 3.2-4.3 3.2zm0-2.3c.8 0 1.5-.7 2.8-2.5l.9-1.3-.9-1.3c-1.1-1.5-1.7-2-2.5-2-1.2 0-2.1 1.6-2.1 3.7 0 1.9.7 3.4 1.8 3.4zm10.6 0c1.1 0 1.8-1.5 1.8-3.4 0-2.1-.9-3.7-2.1-3.7-.8 0-1.4.5-2.5 2l-.9 1.3.9 1.3c1.3 1.8 2 2.5 2.8 2.5z"
              fill="#0081FB"
            />
          </svg>
        );

      case 'MSFT':
        return (
          <svg viewBox="0 0 36 36" className="w-full h-full">
            <circle cx="18" cy="18" r="18" fill="#181822" />
            <rect x="9.5" y="9.5" width="7.8" height="7.8" rx="0.6" fill="#F25022" />
            <rect x="18.7" y="9.5" width="7.8" height="7.8" rx="0.6" fill="#7FBA00" />
            <rect x="9.5" y="18.7" width="7.8" height="7.8" rx="0.6" fill="#00A4EF" />
            <rect x="18.7" y="18.7" width="7.8" height="7.8" rx="0.6" fill="#FFB900" />
          </svg>
        );

      case 'NVDA':
        return (
          <svg viewBox="0 0 36 36" className="w-full h-full">
            <circle cx="18" cy="18" r="18" fill="#76B900" />
            <path
              d="M17.2 12.2v-2.1c.3 0 .5-.1.8-.1 4.6 0 8.5 3.6 9.8 7.9-1.4 3.4-4.7 6.1-8.8 6.1-.7 0-1.3-.1-1.8-.2v-2.3c.5.1 1.1.2 1.7.2 2.9 0 5.3-1.9 6.3-4.1-.9-2.7-3.4-5.4-6.9-5.4-.4 0-.7 0-1.1.1zm0 2.5v4.8c.5.2 1.1.3 1.7.3 1.6 0 2.9-1 3.5-2.4-.5-1.5-1.9-2.8-3.9-2.8-.5 0-.9.1-1.3.1zm-8.6 3.3c1.2-3.4 4.3-6.1 8.1-6.5v2.2c-2.6.4-4.7 2.2-5.6 4.4 1 2.2 3.1 4.1 5.6 4.5v2.2c-3.8-.4-6.9-3.1-8.1-6.8z"
              fill="#FFFFFF"
            />
          </svg>
        );

      case 'TSLA':
        return (
          <svg viewBox="0 0 36 36" className="w-full h-full">
            <circle cx="18" cy="18" r="18" fill="#E31937" />
            <path
              d="M18 28.2l2.1-13.7h4.2c1.3 0 2.3-.5 2.7-1.4H20c-.8 0-1.4.4-2 1-.6-.6-1.2-1-2-1H9c.4.9 1.4 1.4 2.7 1.4h4.2L18 28.2zm-9-16.8c2.9-.9 6-1.4 9-1.4s6.1.5 9 1.4l.7-1.6C24.5 8.8 21.3 8.3 18 8.3s-6.5.5-9.7 1.5l.7 1.6z"
              fill="#FFFFFF"
            />
          </svg>
        );

      case 'SPCX':
        return (
          <svg viewBox="0 0 36 36" className="w-full h-full">
            <circle cx="18" cy="18" r="18" fill="#101218" />
            <path d="M10.5 11.5h3.2l4.8 6.4 4.5-6.4h3l-5.9 8.1 6.3 8.4h-3.2l-5-6.7-5 6.7h-3l6.4-8.4-6.1-8.1z" fill="#FFFFFF" />
            <path d="M9 24.5c5.5-4.8 11.5-8.5 19.5-10.8" stroke="#A377FF" strokeWidth="1.6" strokeLinecap="round" fill="none" />
          </svg>
        );

      case 'CL':
        return (
          <svg viewBox="0 0 36 36" className="w-full h-full">
            <circle cx="18" cy="18" r="18" fill="#1E293B" />
            <path
              d="M18 8.5c-3.5 5-6.5 8.6-6.5 12.2a6.5 6.5 0 0 0 13 0c0-3.6-3-7.2-6.5-12.2z"
              fill="#F8FAFC"
            />
            <path d="M15.2 21.5a3 3 0 0 0 2.5 2.5" stroke="#1E293B" strokeWidth="1.6" strokeLinecap="round" fill="none" />
          </svg>
        );

      case 'EUR':
        return (
          <svg viewBox="0 0 36 36" className="w-full h-full">
            <circle cx="18" cy="18" r="18" fill="#003399" />
            <path
              d="M23.5 12.8a6.8 6.8 0 0 0-9.9 2.4H11v1.8h2c0 .3-.1.7-.1 1s0 .7.1 1h-2v1.8h2.6a6.8 6.8 0 0 0 9.9 2.4l-1.2-1.8a4.7 4.7 0 0 1-6.2-.6h4.9v-1.8h-5.6c0-.3-.1-.7-.1-1s0-.7.1-1h5.6v-1.8h-4.9a4.7 4.7 0 0 1 6.2-.6l1.2-1.8z"
              fill="#FFCC00"
            />
          </svg>
        );

      case 'GBP':
        return (
          <svg viewBox="0 0 36 36" className="w-full h-full">
            <circle cx="18" cy="18" r="18" fill="#1D4ED8" />
            <path
              d="M14.2 22.8c1-1.3 1.4-2.7 1.4-4.2v-.8H13v-1.9h2.6v-1.1c0-3 1.9-5 5-5 1.8 0 3.2.6 4.1 1.6l-1.5 1.6c-.6-.6-1.4-1-2.4-1-1.6 0-2.6 1.1-2.6 2.8v1.1h3.9v1.9h-3.9v.9c0 1.4-.3 2.5-1 3.6h6.4v2.2H12.2v-1.7h2z"
              fill="#FFFFFF"
            />
          </svg>
        );

      default:
        return (
          <svg viewBox="0 0 36 36" className="w-full h-full">
            <circle cx="18" cy="18" r="18" fill="#7F33FF" />
            <text
              x="18"
              y="22"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="11"
              fontWeight="700"
              fontFamily="Instrument Sans, sans-serif"
            >
              {code.slice(0, 4)}
            </text>
          </svg>
        );
    }
  };

  return (
    <div
      style={{ width: size, height: size }}
      className={`rounded-full overflow-hidden shrink-0 inline-flex items-center justify-center shadow-sm ${className}`}
    >
      {renderSvg()}
    </div>
  );
};
