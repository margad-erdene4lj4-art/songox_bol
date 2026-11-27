# Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants

1. **Strict Owner Isolation (PII Protection)**:
   - `/users/{userId}` contains PII (`email`, `displayName`, `studentName`, `aimag`, `soum`). Only the authenticated owner (`request.auth.uid == userId`) with a verified email (`request.auth.token.email_verified == true`) may `get`, `create`, or `update` their own profile. Blanket `list` or cross-user reads are denied.
2. **Master Gate on Subcollections**:
   - `/users/{userId}/drafts/{draftId}` and `/users/{userId}/submissions/{submissionId}` require both `request.auth.uid == userId` and `exists(/databases/$(database)/documents/users/$(userId))` (for creates/updates via parent or `isOwner`). On `list`, queries are strictly bounded to `resource.data.userId == request.auth.uid`.
3. **Path Variable Hardening**:
   - Every `{userId}`, `{draftId}`, and `{submissionId}` on single-document operations (`get`, `create`, `update`, `delete`) must satisfy `isValidId(id)` (`size() <= 128` and `^[a-zA-Z0-9_\-]+$`).
4. **Strict Keys, Types, Bounds, and Immutable Fields**:
   - Every write must pass `isValidUserProfile`, `isValidSurveyDraft`, or `isValidSurveySubmission`.
   - `uid` / `userId` and `createdAt` are immutable after creation.
   - `createdAt` must equal `request.time` on create; `updatedAt` must equal `request.time` on create and update.
   - All array fields (`favSubjects`, `eyeshSubjects`, `hobbies`, `topCareerIds`, `topCareerPercents`) enforce bounded `.size()` and element type checks.
   - `SurveySubmission` enforces terminal `status == 'completed'` and only allows updating the personal `note` + `updatedAt` field via `affectedKeys().hasOnly(['note', 'updatedAt'])`.

## 2. The "Dirty Dozen" Adversarial Payloads

1. **Identity Spoofing on Profile Create**: Create `/users/victimUid` as `attackerUid` -> `PERMISSION_DENIED`.
2. **Unverified Email Write**: Authenticated user with `email_verified: false` creating `/users/{uid}` -> `PERMISSION_DENIED`.
3. **PII Blanket Read / List**: Authenticated user attempting `get(/users/otherUid)` or `list(/users)` -> `PERMISSION_DENIED`.
4. **Shadow Field Injection ("Ghost Field")**: Create `/users/{uid}` with extra field `isAdmin: true` or `role: "admin"` -> `PERMISSION_DENIED`.
5. **Path ID Poisoning**: Create `/users/{uid}/submissions/bad$id..with/junk` or 1.5KB string ID -> `PERMISSION_DENIED`.
6. **Client Timestamp Forgery**: Create `/users/{uid}/submissions/sub1` with `createdAt` set to a past date instead of `request.time` -> `PERMISSION_DENIED`.
7. **Immutable Owner Tampering**: Update `/users/{uid}/submissions/sub1` changing `userId` -> `PERMISSION_DENIED`.
8. **Immutable Survey Result Tampering**: Update `/users/{uid}/submissions/sub1` changing `topCareerIds` or `status` -> `PERMISSION_DENIED`.
9. **Unbounded Array / Denial-of-Wallet**: Create `/users/{uid}/drafts/current` with 50 items in `hobbies` -> `PERMISSION_DENIED`.
10. **Array Element Type Poisoning**: Create `/users/{uid}/drafts/current` with `favSubjects: [12345]` (number instead of string) -> `PERMISSION_DENIED`.
11. **Oversized String Exhaustion**: Update `/users/{uid}/submissions/sub1` with `note` > 500 characters -> `PERMISSION_DENIED`.
12. **Cross-User Subcollection List/Delete**: User A attempting `list` or `delete` on `/users/userB/submissions` -> `PERMISSION_DENIED`.
