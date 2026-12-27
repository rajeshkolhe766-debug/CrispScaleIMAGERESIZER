# CrispScale Firestore Security Specification

## 1. Data Invariants
1. **Owner-Only Isolation**: Every user document (`/users/{userId}`) and subcollection (`/private`, `/presets`, `/history`, `/inquiries`) is strictly readable and writable only by the authenticated, email-verified user whose `request.auth.uid == userId` (with admin read-only visibility on non-PII `/users/{userId}`).
2. **RBAC Admin Control**: Admin privileges are verified via `isVerifiedUser()` combined with either `/admins/{uid}` document existence or the bootstrapped verified admin email (`rajeshkolhe766@gmail.com`). Regular users cannot create `/admins/{uid}` documents or modify `/siteConfig/seo`.
3. **Master Gate Enforcement**: No subcollection document may be created unless the parent `/users/{userId}` document exists (or is created in the same atomic batch via `existsAfter`).
4. **PII Isolation**: Email addresses are stored exclusively inside `/users/{userId}/private/info` and are inaccessible even to admins (`isOwner(userId)` only).
5. **Global Inbox Separation**: Inquiries submitted to `/inquiries/{inquiryId}` enforce `status == 'open'` and forbid `adminNote` on user creation, while allowing only admins to update `status` and `adminNote` without mutating user message text.
6. **Immutability & Temporal Integrity**: `uid`, `ownerId`, and `createdAt` cannot be modified after creation. All timestamps must equal `request.time`.

## 2. The "Dirty Dozen" Adversarial Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated Read**: `GET /users/uid_alice` with `auth = null`.
2. **Cross-User PII Read**: `GET /users/uid_alice/private/info` authenticated as `uid_bob` or even as an admin.
3. **Admin Email Spoofing**: `WRITE /siteConfig/seo` with `email: "rajeshkolhe766@gmail.com"` and `email_verified: false`.
4. **Self-Assigned Admin Escalation**: `CREATE /admins/uid_bob` authenticated as non-admin `uid_bob`.
5. **Non-Admin SEO Config Tampering**: `UPDATE /siteConfig/seo` authenticated as non-admin `uid_bob`.
6. **UID Spoofing on Create**: `CREATE /users/uid_alice/presets/p1` with `ownerId: "uid_bob"` while authenticated as `uid_alice`.
7. **Shadow Field Injection**: `CREATE /users/uid_alice` including `"isAdmin": true` or `"role": "admin"`.
8. **Inquiry AdminNote Spoofing**: `CREATE /inquiries/inq_1` as a user with `status: "resolved"` or `adminNote: "Approved"`.
9. **Path ID Poisoning**: `CREATE /users/uid_alice/presets/invalid$id!with*badchars` (fails `isValidId()`).
10. **Out-of-Bounds Dimension Attack**: `CREATE /users/uid_alice/presets/p1` with `width: 999999`.
11. **Client Timestamp Forgery**: `CREATE /users/uid_alice/history/h1` with `createdAt: "2020-01-01T00:00:00Z"`.
12. **Orphaned Subcollection Write**: `CREATE /users/uid_ghost/presets/p1` when `/users/uid_ghost` does not exist.
