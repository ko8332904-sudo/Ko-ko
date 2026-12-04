import React, { useEffect, useState } from 'react';
import { formatMoney, useVoltex } from '../context/VoltexContext';
import { TopBar } from '../components/TopBar';

export const AdminPanelPage: React.FC = () => {
  const {
    users,
    totalUsersCount,
    requests,
    supportTickets,
    selectedAdminTicketId,
    setSelectedAdminTicketId,
    activityLogs,
    adjustUserBalance,
    setUserBalance,
    updateUserProfile,
    toggleUserStatus,
    deleteUser,
    createUser,
    approveRequest,
    rejectRequest,
    replySupportTicket,
  } = useVoltex();

  const [adminTab, setAdminTab] = useState<'users' | 'support'>('users');
  const [selectedUserId, setSelectedUserId] = useState<string>('');
  const [adjustAmount, setAdjustAmount] = useState('500.00');
  const [balanceNotice, setBalanceNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [editId, setEditId] = useState('');
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [profileNotice, setProfileNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [userSearch, setUserSearch] = useState('');
  const [showAddUser, setShowAddUser] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserBalance, setNewUserBalance] = useState('0.00');
  const [ticketDrafts, setTicketDrafts] = useState<Record<string, string>>({});

  const selectedUser =
    users.find((u) => (u.uid || u.id) === selectedUserId || u.id === selectedUserId) ??
    users[0] ??
    null;
  const selectedTicket =
    supportTickets.find((t) => t.id === selectedAdminTicketId) ?? supportTickets[0] ?? null;

  useEffect(() => {
    if (!selectedUser) {
      setEditId('');
      setEditName('');
      setEditEmail('');
      return;
    }
    setEditId(selectedUser.id);
    setEditName(selectedUser.name);
    setEditEmail(selectedUser.email);
  }, [selectedUser?.uid, selectedUser?.id, selectedUser?.name, selectedUser?.email]);

  const filteredUsers = users.filter((u) => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      u.id.toLowerCase().includes(q) ||
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q)
    );
  });

  const unreadSupportCount = supportTickets.filter((t) => !t.reply).length;

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    const bal = parseFloat(newUserBalance) || 0;
    if (!newUserName.trim()) return;
    createUser(newUserName, `${newUserName.toLowerCase().replace(/\s+/g, '')}@gmail.com`, bal);
    setNewUserName('');
    setShowAddUser(false);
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

      <TopBar variant="admin" />

      <main className="relative z-10 flex-1 w-full max-w-[1280px] mx-auto px-4 md:px-gutter-xl py-gutter-xl flex flex-col gap-gutter-lg">
        {/* Top Metrics Row */}
        <section aria-label="Platform metrics" className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
          <div className="bg-surface-container border border-outline rounded-md p-gutter-md flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant">Total Users</span>
            <span className="font-headline text-headline-lg text-on-surface tabular-nums">
              {totalUsersCount.toLocaleString('en-US')}
            </span>
          </div>
          <div className="bg-surface-container border border-outline rounded-md p-gutter-md flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant">Total Liquidity</span>
            <span className="font-headline text-headline-lg text-primary-text tabular-nums">$4.82M</span>
          </div>
          <div className="bg-surface-container border border-outline rounded-md p-gutter-md flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant">Pending Requests</span>
            <span className="font-headline text-headline-lg text-on-surface tabular-nums">
              {requests.length}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setAdminTab('support')}
            className="bg-surface-container border border-outline hover:border-primary rounded-md p-gutter-md flex flex-col gap-gutter-xs text-left transition-colors"
          >
            <span className="font-label text-label-sm text-on-surface-variant">Support Inbox (Click to Open)</span>
            <span className="font-headline text-headline-lg text-success tabular-nums">
              {unreadSupportCount}
            </span>
          </button>
        </section>

        {/* Tab Switcher */}
        <div className="flex items-center gap-gutter-md border-b border-outline pb-gutter-md">
          <button
            type="button"
            onClick={() => setAdminTab('users')}
            className={`font-label text-label-lg py-2 px-4 rounded transition-colors ${
              adminTab === 'users'
                ? 'bg-primary text-on-primary'
                : 'bg-surface-container border border-outline text-on-surface-variant hover:text-on-surface'
            }`}
          >
            User Management &amp; Wallet Control
          </button>
          <button
            type="button"
            onClick={() => setAdminTab('support')}
            className={`font-label text-label-lg py-2 px-4 rounded transition-colors relative ${
              adminTab === 'support'
                ? 'bg-primary text-on-primary'
                : 'bg-surface-container border border-outline text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Customer Support &amp; Messaging Center
            {unreadSupportCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-success text-on-primary font-mono text-[10px] px-1.5 py-0.5 rounded-full">
                {unreadSupportCount}
              </span>
            )}
          </button>
        </div>

        {adminTab === 'support' ? (
          /* Dedicated Customer Support & Messaging Workspace */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
            {/* Left Column: Tickets List (4 cols) */}
            <div className="lg:col-span-4 bg-surface-container border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between">
                <h2 className="font-title text-title-md text-on-surface">User Inquiries</h2>
                <span className="font-mono text-label-sm text-primary-text">{supportTickets.length} Total</span>
              </div>
              <div className="flex flex-col gap-gutter-sm max-h-[600px] overflow-y-auto">
                {supportTickets.map((ticket) => {
                  const isSelected = selectedTicket?.id === ticket.id;
                  const isPending = !ticket.reply;
                  return (
                    <button
                      key={ticket.id}
                      type="button"
                      onClick={() => setSelectedAdminTicketId(ticket.id)}
                      className={`w-full text-left p-gutter-md rounded border transition-colors flex flex-col gap-1 ${
                        isSelected
                          ? 'bg-surface-container-high border-primary'
                          : 'bg-surface border-outline hover:border-outline-variant'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-label text-label-md text-on-surface truncate">{ticket.name}</span>
                        <span
                          className={`font-mono text-[11px] px-1.5 py-0.5 rounded ${
                            isPending ? 'bg-error/20 text-error' : 'bg-success/20 text-success'
                          }`}
                        >
                          {isPending ? 'Pending' : 'Replied'}
                        </span>
                      </div>
                      <span className="font-mono text-label-sm text-primary-text">{ticket.userId} · {ticket.id}</span>
                      <p className="font-body text-body-sm text-on-surface-variant truncate mt-1">
                        {ticket.message}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Column: Active Conversation & Reply Console (8 cols) */}
            <div className="lg:col-span-8 bg-surface-container border border-outline rounded-md flex flex-col min-h-[600px]">
              {selectedTicket ? (
                <>
                  <div className="px-gutter-lg py-gutter-md border-b border-outline flex items-center justify-between">
                    <div className="flex flex-col">
                      <h2 className="font-title text-title-md text-on-surface">{selectedTicket.name}</h2>
                      <span className="font-mono text-label-sm text-on-surface-variant">
                        User ID: {selectedTicket.userId} · Ticket: {selectedTicket.id}
                      </span>
                    </div>
                    <span
                      className={`font-label text-label-sm px-2.5 py-1 rounded-full ${
                        selectedTicket.reply ? 'bg-success/20 text-success' : 'bg-primary/20 text-primary-text'
                      }`}
                    >
                      {selectedTicket.reply ? 'Resolved & Replied' : 'Action Required'}
                    </span>
                  </div>

                  <div className="flex-1 p-gutter-lg flex flex-col gap-gutter-md overflow-y-auto max-h-[440px]">
                    {(selectedTicket.messages && selectedTicket.messages.length > 0
                      ? selectedTicket.messages
                      : [
                          {
                            id: `fallback-u-${selectedTicket.id}`,
                            sender: 'user' as const,
                            text: selectedTicket.message,
                            time: '',
                          },
                          ...(selectedTicket.reply
                            ? [
                                {
                                  id: `fallback-s-${selectedTicket.id}`,
                                  sender: 'support' as const,
                                  text: selectedTicket.reply,
                                  time: '',
                                },
                              ]
                            : []),
                        ]
                    ).map((msg) => {
                      const isAdmin = msg.sender === 'support';
                      return (
                        <div
                          key={msg.id}
                          className={
                            isAdmin
                              ? 'flex flex-col items-end gap-1 max-w-[80%] self-end'
                              : 'flex flex-col items-start gap-1 max-w-[80%]'
                          }
                        >
                          <div
                            className={
                              isAdmin
                                ? 'bg-primary text-on-primary rounded-md p-gutter-md'
                                : 'bg-surface-container-high border border-outline rounded-md p-gutter-md'
                            }
                          >
                            <p
                              className={`font-body text-body-md ${
                                isAdmin ? 'text-on-primary' : 'text-on-surface'
                              }`}
                            >
                              {msg.text}
                            </p>
                          </div>
                          <span className="font-mono text-label-sm text-on-surface-variant">
                            {isAdmin ? 'Admin Support Desk' : selectedTicket.name}
                            {msg.time ? ` · ${msg.time}` : ''}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Reply Form */}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const draft = ticketDrafts[selectedTicket.id] || '';
                      if (!draft.trim()) return;
                      replySupportTicket(selectedTicket.id, draft);
                      setTicketDrafts((prev) => ({ ...prev, [selectedTicket.id]: '' }));
                    }}
                    className="p-gutter-lg border-t border-outline flex flex-col gap-gutter-md bg-surface"
                  >
                    <div className="flex flex-wrap gap-2">
                      <span className="font-label text-label-sm text-on-surface-variant self-center">Quick Templates:</span>
                      {['Your deposit has been verified and credited.', 'Please provide your KYC verification documents.', 'Your withdrawal request is processing.'].map((tmpl) => (
                        <button
                          key={tmpl}
                          type="button"
                          onClick={() => setTicketDrafts((prev) => ({ ...prev, [selectedTicket.id]: tmpl }))}
                          className="bg-surface-container border border-outline text-on-surface-variant hover:text-on-surface font-label text-label-sm px-2 py-1 rounded"
                        >
                          {tmpl.slice(0, 32)}...
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-gutter-md">
                      <input
                        type="text"
                        value={ticketDrafts[selectedTicket.id] || ''}
                        onChange={(e) =>
                          setTicketDrafts((prev) => ({ ...prev, [selectedTicket.id]: e.target.value }))
                        }
                        placeholder="Type official response to user..."
                        required
                        className="flex-1 bg-surface-container border border-outline rounded text-on-surface font-body text-body-md py-3 px-4 focus:border-primary focus:ring-0 focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="bg-primary text-on-primary font-label text-label-lg px-6 py-3 rounded hover:bg-primary-container transition-colors shrink-0"
                      >
                        Send Reply
                      </button>
                    </div>
                  </form>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center p-8 text-on-surface-variant font-body text-body-lg">
                  Select a user ticket to view conversation.
                </div>
              )}
            </div>
          </div>
        ) : (
          /* User Management & Requests Tab */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
            {/* Left (5 cols): Balance Control + Pending Requests */}
            <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
              <section
                aria-label="User balance control"
                className="bg-surface-container border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-col min-w-0">
                    <span className="font-label text-label-sm text-on-surface-variant">Selected User</span>
                    <span className="font-mono text-label-lg text-on-surface truncate">
                      {selectedUser ? `${selectedUser.id} · ${selectedUser.name}` : 'No user selected'}
                    </span>
                  </div>
                  {selectedUser && (
                    <div className="flex items-center gap-gutter-xs shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleUserStatus(selectedUser.id)}
                        className={`bg-surface-container-high border border-outline px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm ${
                          selectedUser.active ? 'text-success' : 'text-error'
                        }`}
                      >
                        {selectedUser.active ? 'Active' : 'Frozen'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const targetKey = selectedUser.uid || selectedUser.id;
                          const next = users.find((u) => (u.uid || u.id) !== targetKey);
                          deleteUser(targetKey);
                          setSelectedUserId(next ? next.uid || next.id : '');
                        }}
                        aria-label="Delete selected user"
                        className="w-8 h-8 rounded-full bg-surface-container-high border border-outline text-error hover:bg-surface inline-flex items-center justify-center transition-colors"
                      >
                        <span aria-hidden="true" className="material-symbols-outlined text-[16px]">
                          delete
                        </span>
                      </button>
                    </div>
                  )}
                </div>

                <div className="bg-surface-container-high border border-outline rounded p-gutter-sm flex items-center justify-between">
                  <span className="font-label text-label-sm text-on-surface-variant">Current Balance</span>
                  <span className="font-mono text-mono-md text-on-surface tabular-nums">
                    {formatMoney(selectedUser ? selectedUser.balance : 0)}
                  </span>
                </div>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-on-surface-variant">Select User Account</span>
                  <select
                    value={selectedUser ? selectedUser.uid || selectedUser.id : ''}
                    onChange={(e) => setSelectedUserId(e.target.value)}
                    className="w-full bg-surface-container-high border border-outline rounded text-on-surface font-mono text-label-md py-gutter-xs px-gutter-sm focus:border-primary focus:ring-0 focus:outline-none"
                  >
                    {users.map((u) => (
                      <option key={u.uid || u.id} value={u.uid || u.id}>
                        {u.id} · {u.name} ({formatMoney(u.balance)})
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-on-surface-variant">Adjust Amount (USDT)</span>
                  <input
                    type="number"
                    value={adjustAmount}
                    onChange={(e) => setAdjustAmount(e.target.value)}
                    min="0"
                    step="0.01"
                    className="w-full bg-surface-container-high border border-outline rounded text-on-surface font-mono text-mono-md py-gutter-sm px-gutter-md tabular-nums focus:border-primary focus:ring-0 focus:outline-none"
                  />
                </label>

                <div className="grid grid-cols-3 gap-gutter-sm">
                  <button
                    type="button"
                    onClick={async () => {
                      if (!selectedUser) return;
                      const amt = parseFloat(adjustAmount) || 0;
                      if (amt <= 0) return;
                      const ok = await adjustUserBalance(selectedUser.id, amt);
                      setBalanceNotice(
                        ok
                          ? { ok: true, text: `Added ${formatMoney(amt)} to ${selectedUser.name}` }
                          : { ok: false, text: 'Failed to update balance.' }
                      );
                      window.setTimeout(() => setBalanceNotice(null), 2600);
                    }}
                    className="bg-success text-on-success font-label text-label-sm py-gutter-sm px-gutter-sm rounded text-center hover:opacity-90 transition-opacity"
                  >
                    Add Balance
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!selectedUser) return;
                      const amt = parseFloat(adjustAmount) || 0;
                      if (amt <= 0) return;
                      const ok = await adjustUserBalance(selectedUser.id, -amt);
                      setBalanceNotice(
                        ok
                          ? { ok: true, text: `Deducted ${formatMoney(amt)} from ${selectedUser.name}` }
                          : { ok: false, text: 'Failed to update balance.' }
                      );
                      window.setTimeout(() => setBalanceNotice(null), 2600);
                    }}
                    className="bg-error text-on-error font-label text-label-sm py-gutter-sm px-gutter-sm rounded text-center hover:opacity-90 transition-opacity"
                  >
                    Deduct Balance
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!selectedUser) return;
                      const amt = parseFloat(adjustAmount);
                      if (!Number.isFinite(amt) || amt < 0) return;
                      const ok = await setUserBalance(selectedUser.id, amt);
                      setBalanceNotice(
                        ok
                          ? { ok: true, text: `Set ${selectedUser.name} balance to ${formatMoney(amt)}` }
                          : { ok: false, text: 'Failed to set balance.' }
                      );
                      window.setTimeout(() => setBalanceNotice(null), 2600);
                    }}
                    className="bg-primary text-on-primary font-label text-label-sm py-gutter-sm px-gutter-sm rounded text-center hover:bg-primary-container transition-colors"
                  >
                    Set Exact
                  </button>
                </div>

                {balanceNotice && (
                  <p className={`font-label text-label-sm text-center ${balanceNotice.ok ? 'text-success' : 'text-error'}`}>
                    {balanceNotice.text}
                  </p>
                )}

                {selectedUser && (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const nextId = editId.trim();
                      const nextName = editName.trim();
                      const nextEmail = editEmail.trim();
                      if (!nextId || !nextName) return;
                      const res = await updateUserProfile(selectedUser.id, {
                        newId: nextId,
                        newName: nextName,
                        newEmail: nextEmail,
                      });
                      if (res.ok) {
                        setSelectedUserId(selectedUser.uid || nextId);
                        setProfileNotice({
                          ok: true,
                          text: `Updated profile to ${nextId} · ${nextName}`,
                        });
                      } else {
                        setProfileNotice({
                          ok: false,
                          text: res.error || 'Failed to update profile.',
                        });
                      }
                      window.setTimeout(() => setProfileNotice(null), 2600);
                    }}
                    className="border-t border-outline pt-gutter-md flex flex-col gap-gutter-sm"
                  >
                    <span className="font-label text-label-md text-on-surface">
                      Edit User Name &amp; ID
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                      <label className="flex flex-col gap-1">
                        <span className="font-label text-label-sm text-on-surface-variant">Account ID</span>
                        <input
                          type="text"
                          value={editId}
                          onChange={(e) => setEditId(e.target.value)}
                          placeholder="VTX-1204"
                          required
                          className="w-full bg-surface-container-high border border-outline rounded text-on-surface font-mono text-label-md py-gutter-xs px-gutter-sm focus:border-primary focus:ring-0 focus:outline-none"
                        />
                      </label>
                      <label className="flex flex-col gap-1">
                        <span className="font-label text-label-sm text-on-surface-variant">Account Name</span>
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          placeholder="User Name"
                          required
                          className="w-full bg-surface-container-high border border-outline rounded text-on-surface font-body text-body-md py-gutter-xs px-gutter-sm focus:border-primary focus:ring-0 focus:outline-none"
                        />
                      </label>
                    </div>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-on-surface-variant">Email</span>
                      <input
                        type="email"
                        value={editEmail}
                        onChange={(e) => setEditEmail(e.target.value)}
                        placeholder="user@gmail.com"
                        className="w-full bg-surface-container-high border border-outline rounded text-on-surface font-body text-body-md py-gutter-xs px-gutter-sm focus:border-primary focus:ring-0 focus:outline-none"
                      />
                    </label>
                    <button
                      type="submit"
                      className="bg-surface-container-high border border-primary text-primary-text hover:bg-primary hover:text-on-primary font-label text-label-sm py-gutter-sm px-gutter-md rounded transition-colors"
                    >
                      Save Name &amp; ID
                    </button>
                    {profileNotice && (
                      <p
                        className={`font-label text-label-sm text-center ${
                          profileNotice.ok ? 'text-success' : 'text-error'
                        }`}
                      >
                        {profileNotice.text}
                      </p>
                    )}
                  </form>
                )}
              </section>

              {/* Pending Deposit & Withdrawal Requests */}
              <section
                aria-label="Pending requests"
                className="bg-surface-container border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-title text-title-md text-on-surface">Pending Requests</h2>
                  <span className="font-mono text-label-sm text-primary-text">{requests.length} Requests</span>
                </div>

                {requests.length === 0 ? (
                  <p className="font-body text-body-md text-on-surface-variant text-center py-4">
                    No pending deposit or withdrawal requests.
                  </p>
                ) : (
                  <div className="flex flex-col gap-gutter-md">
                    {requests.map((req) => (
                      <div
                        key={req.id}
                        className="bg-surface-container-high border border-outline rounded p-gutter-md flex flex-col gap-gutter-sm"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-label text-label-md text-on-surface">
                            {req.type} · {req.userId} ({req.name})
                          </span>
                          <span className="font-mono text-mono-md text-primary-text tabular-nums">
                            {formatMoney(req.amount)}
                          </span>
                        </div>
                        <div className="flex flex-col text-label-sm text-on-surface-variant font-mono">
                          <span>Method: {req.method}</span>
                          {req.destination && <span>Destination: {req.destination}</span>}
                          {req.receiptName && <span>Receipt: {req.receiptName}</span>}
                        </div>
                        <div className="grid grid-cols-2 gap-gutter-sm mt-1">
                          <button
                            type="button"
                            onClick={() => approveRequest(req.id)}
                            className="bg-success text-on-success font-label text-label-sm py-1.5 rounded text-center hover:opacity-90 transition-opacity"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => rejectRequest(req.id)}
                            className="bg-error text-on-error font-label text-label-sm py-1.5 rounded text-center hover:opacity-90 transition-opacity"
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>

            {/* Right (7 cols): User List + Activity Log */}
            <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
              <section
                aria-label="User database"
                className="bg-surface-container border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h2 className="font-title text-title-md text-on-surface">Registered Users</h2>
                  <div className="flex items-center gap-gutter-sm">
                    <div className="flex items-center bg-surface-container-high border border-outline rounded px-2">
                      <span aria-hidden="true" className="material-symbols-outlined text-on-surface-variant text-[18px]">
                        search
                      </span>
                      <input
                        type="search"
                        value={userSearch}
                        onChange={(e) => setUserSearch(e.target.value)}
                        placeholder="Search ID or name..."
                        className="w-40 sm:w-48 bg-transparent border-none text-on-surface placeholder-on-surface-variant font-body text-body-md py-gutter-xs px-gutter-xs focus:ring-0 focus:outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowAddUser((s) => !s)}
                      className="bg-surface-container border border-outline text-primary-text font-label text-label-sm px-gutter-md py-gutter-sm rounded inline-flex items-center gap-gutter-xs hover:bg-surface-container-high transition-colors whitespace-nowrap"
                    >
                      <span aria-hidden="true" className="material-symbols-outlined text-[16px]">
                        person_add
                      </span>
                      <span>Add User</span>
                    </button>
                  </div>
                </div>

                {showAddUser && (
                  <form
                    onSubmit={handleAddUser}
                    className="bg-surface-container border border-outline rounded-md p-gutter-md grid grid-cols-12 gap-gutter-sm"
                  >
                    <input
                      type="text"
                      value={newUserName}
                      onChange={(e) => setNewUserName(e.target.value)}
                      placeholder="Full Name"
                      required
                      className="col-span-5 bg-surface-container-high border border-outline rounded text-on-surface font-body text-body-md py-gutter-xs px-gutter-sm focus:border-primary focus:ring-0 focus:outline-none"
                    />
                    <input
                      type="number"
                      value={newUserBalance}
                      onChange={(e) => setNewUserBalance(e.target.value)}
                      min="0"
                      step="0.01"
                      required
                      className="col-span-4 bg-surface-container-high border border-outline rounded text-on-surface font-mono text-mono-md py-gutter-xs px-gutter-sm tabular-nums focus:border-primary focus:ring-0 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="col-span-3 bg-primary text-on-primary font-label text-label-sm rounded hover:bg-primary-container transition-colors"
                    >
                      Create
                    </button>
                  </form>
                )}

                <div className="bg-surface-container border border-outline rounded-md divide-y divide-outline">
                  {filteredUsers.map((u) => {
                    const userKey = u.uid || u.id;
                    const activeSelection = (selectedUser?.uid || selectedUser?.id) === userKey;
                    return (
                      <button
                        key={userKey}
                        type="button"
                        onClick={() => setSelectedUserId(userKey)}
                        className={`w-full flex items-center justify-between px-gutter-md py-gutter-sm text-left transition-colors ${
                          activeSelection ? 'bg-surface-container-high' : 'hover:bg-surface-container-high'
                        }`}
                      >
                        <div className="flex flex-col">
                          <span className="font-label text-label-lg text-on-surface">{u.name}</span>
                          <span className="font-mono text-label-sm text-primary-text">
                            {u.id} · {u.email}
                          </span>
                        </div>
                        <div className="flex flex-col items-end">
                          <span className="font-mono text-mono-md text-on-surface tabular-nums">
                            {formatMoney(u.balance)}
                          </span>
                          <span
                            className={`font-label text-label-sm ${
                              u.active ? 'text-success' : 'text-error'
                            }`}
                          >
                            {u.active ? 'Active' : 'Frozen'}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>

              {supportTickets.length > 0 && (
                <section aria-label="Latest support messages" className="flex flex-col gap-gutter-sm">
                  <div className="flex items-center justify-between">
                    <h2 className="font-title text-title-md text-on-surface">Latest User Messages</h2>
                    <button
                      type="button"
                      onClick={() => setAdminTab('support')}
                      className="font-label text-label-sm text-primary-text hover:underline"
                    >
                      Open Support Center →
                    </button>
                  </div>
                  <div className="bg-surface-container border border-outline rounded-md divide-y divide-outline">
                    {supportTickets.slice(0, 4).map((tk) => (
                      <button
                        key={tk.id}
                        type="button"
                        onClick={() => {
                          setSelectedAdminTicketId(tk.id);
                          setAdminTab('support');
                        }}
                        className="w-full text-left flex items-center justify-between px-gutter-md py-gutter-sm gap-gutter-sm hover:bg-surface-container-high transition-colors"
                      >
                        <div className="flex flex-col min-w-0">
                          <span className="font-label text-label-md text-on-surface truncate">
                            {tk.name} · <span className="font-mono text-primary-text">{tk.userId}</span>
                          </span>
                          <span className="font-body text-body-sm text-on-surface-variant truncate">
                            {tk.message}
                          </span>
                        </div>
                        <span
                          className={`font-mono text-label-sm shrink-0 ${
                            tk.reply ? 'text-success' : 'text-error'
                          }`}
                        >
                          {tk.reply ? 'Replied' : 'Reply'}
                        </span>
                      </button>
                    ))}
                  </div>
                </section>
              )}

              <section aria-label="Admin activity log" className="flex flex-col gap-gutter-sm">
                <h2 className="font-title text-title-md text-on-surface">Activity Log</h2>
                <div className="bg-surface-container border border-outline rounded-md divide-y divide-outline">
                  {activityLogs.map((entry) => (
                    <div
                      key={entry.id}
                      className="flex items-center justify-between px-gutter-md py-gutter-sm gap-gutter-sm"
                    >
                      <span className={`font-body text-body-md ${entry.tone}`}>{entry.action}</span>
                      <span className="font-mono text-label-sm text-on-surface-variant shrink-0">
                        {entry.time}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
