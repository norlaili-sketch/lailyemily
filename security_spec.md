# Security Specification - Kiraan Jualan Gerai

## 1. Data Invariants
1. Every `shiftClosings/{closingId}` document must belong to a verified authenticated user (`request.auth != null && request.auth.token.email_verified == true && data.ownerId == request.auth.uid`).
2. `closingId` and `userId` path variables must satisfy `^[a-zA-Z0-9_\-]+$` and `size() <= 128`.
3. `dateIso` must strictly match `^[0-9]{4}-[0-9]{2}-[0-9]{2}$` (`size() == 10`).
4. Numeric monetary fields (`qrSales`, `cashPhysical`, `openingFloat`, `expectedCash`) must be non-negative bounded numbers (`>= 0 && <= 1000000`).
5. `cashSales`, `totalSales`, and `variance` must be numbers within valid ranges and `status` must strictly be one of `['matched', 'short', 'over']`.
6. `createdAt` and `updatedAt` must equal `request.time` on create; `ownerId` and `createdAt` are immutable after create.
7. `allow list` on `shiftClosings` must enforce `resource.data.ownerId == request.auth.uid` at the rule level.
8. `stallSettings/{userId}` may only be read or written by the matching `userId == request.auth.uid` owner.

## 2. Dirty Dozen Attack Payloads (Must All Return PERMISSION_DENIED)
1. Unauthenticated create on `shiftClosings/c1`.
2. Unverified email create on `shiftClosings/c1`.
3. UID spoofing (`ownerId` != `request.auth.uid`).
4. Shadow/ghost field injection (`isAdmin: true`).
5. Path ID poisoning (`closingId` with invalid chars or >128 chars).
6. Invalid `dateIso` format (e.g., `"15/12/2026"` or 10KB string).
7. Client-forged `createdAt` timestamp != `request.time`.
8. Negative or overflow monetary values (`qrSales: -50` or `99999999`).
9. Invalid `status` enum (`status: "hacked"`).
10. Oversized `notes` string (>300 chars).
11. Cross-user `list` or `get` on `shiftClosings`.
12. Cross-user overwrite on `stallSettings/{otherUserId}`.
