# Voltex Firestore Security Specification

## 1. Data Invariants
1. **Zero-Trust Unauthenticated Block**: No unauthenticated client (`request.auth == null`) may read or write any Firestore document.
2. **Verified Email Requirement**: Every standard user operation requires `request.auth.token.email_verified == true`.
3. **Zero-Balance Onboarding**: A user creating their own `/users/{userId}` document must set `balance == 0`, `fundingBalance == 0`, `active == true`, `holdings.size() <= 1` (with `balance == 0`), and `openOrders.size() == 0`.
4. **Admin-Only Identity & Status Control**: Non-admin users cannot modify `uid`, `accountId`, `active`, `email`, or `createdAt` on `/users/{userId}`, nor read or list other users' `/users/*` PII documents.
5. **Immutable Deposit/Withdraw Ownership & Terminal Locking**: Users may only create `/requests/{requestId}` with `ownerUid == request.auth.uid` and `status == 'pending'`. Only `isAdmin()` may transition `status` from `'pending'` to `'approved'` or `'rejected'`, and once non-pending, requests are terminally locked.
6. **Master Gate on Support Messages**: Messages under `/supportTickets/{ticketId}/messages/{messageId}` require the parent `/supportTickets/{ticketId}` to exist and restrict `'user'` messages to the ticket owner and `'support'` messages to `isAdmin()`.
7. **Zero Lookup List Queries**: Every `allow list` block avoids `get()`/`exists()` calls and relies purely on `resource.data.ownerUid == request.auth.uid` or verified bootstrapped admin email.

## 2. "Dirty Dozen" Attack Payloads (Expected: `PERMISSION_DENIED`)
1. Unauthenticated read of `/users/{uid}`.
2. User A creating `/users/{userA}` with `balance: 100000` (self-funding exploit).
3. User A updating `/users/{userA}` with `{ active: false }` or `{ accountId: "ADMIN" }` or `{ isAdmin: true }` (shadow/protected field tamper).
4. User A listing `/users` collection to scrape other traders' emails (PII leak).
5. User A reading `/users/{userB}` directly (`get` PII leak).
6. User A creating `/requests/{reqId}` with `ownerUid: userB` (identity spoofing).
7. User A updating `/requests/{reqId}` to `status: "approved"` (self-approval exploit).
8. Admin or User modifying a terminally locked `/requests/{reqId}` whose `status` is already `'approved'` when not resetting or after terminal state.
9. User A posting a `/supportTickets/{userA}/messages/{msgId}` with `sender: "support"` (impersonating Admin Support Desk).
10. User A posting into `/supportTickets/{userB}/messages/{msgId}` (cross-tenant message injection).
11. Injecting a 200KB string into `accountId`, `name`, or `text` (resource exhaustion / Denial of Wallet).
12. Spoofed token with `email == "ko8332904@gmail.com"` and `email_verified == false` attempting admin list/write.
