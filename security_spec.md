# Broker Academy Firestore Security Specification

## 1. Data Invariants
1. **PII Isolation**: `/users/{userId}` contains private account data (`email`) and is strictly readable/writable ONLY by the authenticated verified owner (`request.auth.uid == userId`). Non-PII public identity lives in `/publicProfiles/{userId}`.
2. **Identity Integrity**: Every document in `/users/{userId}`, `/publicProfiles/{userId}`, `/liveChat/{messageId}`, and `/communityPosts/{postId}` must bind `uid` or `authorUid` strictly to `request.auth.uid` on create and preserve immutability on update.
3. **Temporal Integrity**: `createdAt` and `updatedAt` must strictly equal `request.time` via Firestore `serverTimestamp()`.
4. **Volumetric & Key Guarding**: All string fields have explicit `.size()` bounds; all creates use `hasAll` + `hasOnly`; all updates use `affectedKeys().hasOnly(...)` wrapped by `isValid[Entity](incoming())`.
5. **Query Enforcement**: Every `allow list` explicitly evaluates `resource.data.visibility == 'public'` (no blanket `isSignedIn()` reads).

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Return PERMISSION_DENIED)
1. **Unauthenticated Read of Private Profile**: `GET /users/uid_victim` with `auth = null`.
2. **Cross-User PII Read**: `GET /users/uid_victim` authenticated as `uid_attacker`.
3. **Unverified Email Write**: `CREATE /liveChat/msg_1` where `email_verified = false`.
4. **Author UID Spoofing**: `CREATE /liveChat/msg_2` with `authorUid: "uid_victim"` while signed in as `uid_attacker`.
5. **Shadow Field Injection (Privilege Escalation)**: `CREATE /users/uid_attacker` including extra key `isAdmin: true` or `role: "admin"`.
6. **Client Timestamp Forgery**: `CREATE /communityPosts/post_1` with client-supplied `createdAt` != `request.time`.
7. **ID Poisoning**: `CREATE /liveChat/bad$id..1234` violating `^[a-zA-Z0-9_\-]+$`.
8. **Payload Exhaustion (Denial of Wallet)**: `CREATE /liveChat/msg_3` with a 5,000-character `text` (> 300 maxLength).
9. **Immutable Field Mutation**: `UPDATE /users/uid_attacker` attempting to modify `createdAt` or `uid`.
10. **Cross-User Chat Deletion**: `DELETE /liveChat/msg_victim` authenticated as `uid_attacker`.
11. **Invalid Enum Injection**: `CREATE /liveChat/msg_4` with `sentiment: "HACKED"` outside `['Boğa', 'Ayı', 'Nötr']`.
12. **Blanket Private User Listing**: `LIST /users` by any authenticated user.
