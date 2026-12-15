# Security Specification - Kiraan Jualan Gerai

## 1. Data Invariants
1. Every `shiftClosings/{closingId}` document must belong to a verified authenticated user (`request.auth != null && request.auth.token.email_verified == true && data.ownerId == request.auth.uid`).
2. `closingId` and `userId` path variables must satisfy `^[a-zA-Z0-9_\-]+$` and `size() <= 128`.
3. Numeric monetary fields (`qrSales`, `cashPhysical`, `openingFloat`, `expectedCash`) must be non-negative bounded numbers (`>= 0 && <= 1000000`).
4. `cashSales`, `totalSales`, and `variance` must be numbers within valid ranges (`-1000000 <= val <= 2000000`), and `status` must strictly be one of `['matched', 'short', 'over']`.
5. `createdAt` and `updatedAt` must equal `request.time` on create; `ownerId` and `createdAt` are immutable after create.
6. `allow list` on `shiftClosings` must enforce `resource.data.ownerId == request.auth.uid` at the rule level.
7. `stallSettings/{userId}` may only be read or written by the matching `userId == request.auth.uid` owner.

## 2. Dirty Dozen Attack Payloads (Must All Return PERMISSION_DENIED)
1. **Unauthenticated Create**: Create `shiftClosings/c1` with `request.auth == null`.
2. **Unverified Email Create**: Create `shiftClosings/c1` where `request.auth.token.email_verified == false`.
3. **UID Spoofing**: Create `shiftClosings/c1` with `ownerId: "victim-uid"` while signed in as `"attacker-uid"`.
4. **Shadow / Ghost Field Injection**: Create `shiftClosings/c1` with all required fields plus `isAdmin: true`.
5. **Path ID Poisoning**: Create `shiftClosings/` with ID containing invalid chars or >128 chars.
6. **Client-Forged Timestamp**: Create `shiftClosings/c1` with `createdAt` set to a past client timestamp instead of `request.time`.
7. **Negative / Overflow Monetary Value**: Create `shiftClosings/c1` with `qrSales: -50` or `qrSales: 99999999`.
8. **Invalid Enum Status**: Create `shiftClosings/c1` with `status: "hacked"`.
9. **Oversized Notes String (Denial of Wallet)**: Create `shiftClosings/c1` with `notes` of length 2000 (>300).
10. **Cross-User Read / List**: List or get `shiftClosings` belonging to another `ownerId`.
11. **Immutable Field Tampering**: Update `shiftClosings/c1` changing `ownerId` or `createdAt` or `qrSales` on a closed record.
12. **Cross-User Settings Overwrite**: Write to `stallSettings/otherUserId` when signed in as `attacker-uid`.
