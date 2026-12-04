import React, { useEffect, useRef, useState } from 'react';
import { useVoltex } from '../context/VoltexContext';
import { TopBar } from '../components/TopBar';

const QUICK_TOPICS = [
  { label: 'Deposit Issue', prompt: 'I need help with a pending USDT deposit.' },
  { label: 'Withdraw Delay', prompt: 'My withdrawal is still processing. Can you check?' },
  { label: 'KYC Help', prompt: 'How do I complete KYC verification?' },
  { label: '2FA Reset', prompt: 'I want to update my 2FA security settings.' },
];

export const SupportPage: React.FC = () => {
  const { supportMessages, sendSupportMessage, currentUser, supportTickets } = useVoltex();
  const [input, setInput] = useState('');
  const feedRef = useRef<HTMLDivElement>(null);
  const userTicket = supportTickets.find((t) => t.userId === currentUser?.id);

  useEffect(() => {
    if (feedRef.current) {
      feedRef.current.scrollTop = feedRef.current.scrollHeight;
    }
  }, [supportMessages.length]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    sendSupportMessage(input);
    setInput('');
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
        {/* Left Column: Support Status & Quick Topics (4 cols) */}
        <div className="lg:col-span-4 flex flex-col gap-gutter-lg">
          <section
            aria-label="Support status"
            className="bg-surface-container border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-gutter-sm">
                <div className="w-11 h-11 rounded-md bg-primary text-on-primary flex items-center justify-center shrink-0">
                  <span aria-hidden="true" className="material-symbols-outlined text-[24px]">
                    support_agent
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="font-title text-title-md text-on-surface">Voltex 24/7 Live Desk</span>
                  <span className="font-label text-label-sm text-on-surface-variant">
                    Avg. reply ~2 min · {userTicket?.id ?? 'Live Chat'}
                  </span>
                </div>
              </div>
              <span aria-hidden="true" className="material-symbols-outlined text-primary-text text-[22px]">
                verified
              </span>
            </div>

            <div className="border-t border-outline pt-gutter-md flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-on-surface-variant">Account</span>
                <span className="font-mono text-mono-md text-on-surface">
                  {currentUser?.name ?? 'User'} · {currentUser?.id ?? 'VTX-NEW'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-on-surface-variant">Priority</span>
                <span className="font-label text-label-sm text-success">Verified Member</span>
              </div>
            </div>
          </section>

          <section
            aria-label="Quick topics"
            className="bg-surface-container border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md"
          >
            <h2 className="font-title text-title-md text-on-surface">Quick Topics</h2>
            <div className="flex flex-wrap gap-gutter-sm">
              {QUICK_TOPICS.map((t) => (
                <button
                  key={t.label}
                  type="button"
                  onClick={() => sendSupportMessage(t.prompt)}
                  className="bg-surface-container-high border border-outline text-on-surface-variant hover:text-on-surface hover:border-primary font-label text-label-sm px-gutter-md py-gutter-sm rounded-full transition-colors"
                >
                  {t.label}
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column: Live Support Chat (8 cols) */}
        <section
          aria-label="Live support chat"
          className="lg:col-span-8 bg-surface-container border border-outline rounded-md flex flex-col min-h-[600px] max-h-[700px]"
        >
          <div className="px-gutter-lg py-gutter-md border-b border-outline flex items-center justify-between">
            <div className="flex flex-col">
              <h1 className="font-headline text-title-md text-on-surface">Customer Service Chat</h1>
              <span className="font-label text-label-sm text-on-surface-variant">
                Connected to Voltex Support Desk
              </span>
            </div>
            <span className="font-mono text-mono-md text-primary-text">
              {userTicket ? `Ticket ${userTicket.id}` : 'New Inquiry'}
            </span>
          </div>

          <div ref={feedRef} className="flex-1 overflow-y-auto p-gutter-lg flex flex-col gap-gutter-md">
            {supportMessages.map((msg) => {
              const isUser = msg.sender === 'user';
              return (
                <div
                  key={msg.id}
                  className={
                    isUser
                      ? 'flex flex-col items-end gap-gutter-xs self-end max-w-[75%]'
                      : 'flex flex-col items-start gap-gutter-xs max-w-[75%]'
                  }
                >
                  <div
                    className={
                      isUser
                        ? 'bg-primary text-on-primary rounded-md px-gutter-md py-gutter-sm'
                        : 'bg-surface-container-high border border-outline rounded-md px-gutter-md py-gutter-sm'
                    }
                  >
                    <p
                      className={`font-body text-body-md text-pretty ${
                        isUser ? 'text-on-primary' : 'text-on-surface'
                      }`}
                    >
                      {msg.text}
                    </p>
                  </div>
                  <span className="font-mono text-label-sm text-on-surface-variant px-gutter-xs">
                    {isUser ? 'You' : 'Support'} · {msg.time}
                  </span>
                </div>
              );
            })}
          </div>

          <form onSubmit={handleSend} className="p-gutter-lg border-t border-outline flex items-center gap-gutter-sm">
            <label className="flex-1 block">
              <span className="sr-only font-label text-label-md">Message</span>
              <div className="flex items-center bg-surface border border-outline rounded px-gutter-md transition-colors focus-within:border-primary">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Type your message to Voltex Support..."
                  required
                  className="flex-1 bg-transparent border-none text-on-surface placeholder-on-surface-variant font-body text-body-md py-gutter-sm focus:ring-0 focus:outline-none"
                />
              </div>
            </label>
            <button
              type="submit"
              className="bg-primary text-on-primary font-label text-label-lg px-gutter-lg py-gutter-sm rounded inline-flex items-center gap-gutter-xs hover:bg-primary-container transition-colors shrink-0"
            >
              <span>Send</span>
              <span aria-hidden="true" className="material-symbols-outlined text-[18px]">
                send
              </span>
            </button>
          </form>
        </section>
      </main>
    </div>
  );
};
