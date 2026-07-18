# Security Specification - Exam Paper Leak Inquiry Petition

This document outlines the security architecture, data invariants, and access control models designed to protect the platform.

## 1. Data Invariants

1. **Vote Integrity**:
   - The global counter document (`counters/petition`) can only be incremented. Decrements are strictly illegal.
   - The counter categories are limited to `yes`, `no`, and `undecided`. No other fields can be added.
   - A single user (anonymous session ID or browser device ID) can only associate with a single vote in the database.
   
2. **Testimonial Verification**:
   - Testimonial submissions (`stories/{storyId}`) must have a `name` under 100 characters, a `story` under 2000 characters, and are NOT approved by default (`approved = false`).
   - Only a authenticated administrator can change `approved` from `false` to `true` or delete stories.
   - Normal users can only read stories that have `approved == true`. They cannot see pending stories.

3. **Database Access Restriction**:
   - Client-side direct writes to `counters` are strictly disabled (`allow write: if false`). All vote tallying is mediated by the Express API backend using an atomic transaction to ensure synchronization of voter records and totals.
   - Client-side direct writes to `votes` are strictly disabled to prevent spoofed votes.
   - Normal clients can only read approved stories.

---

## 2. The "Dirty Dozen" Malicious Payloads

The following payloads represent attacks designed to bypass security and corrupt state:

1. **Direct Counter Spoofing**: Attempting to set `counters/petition`'s `yes` count directly to `999999` from the client.
2. **Counter Decrementing**: Client trying to subtract `1000` from `no` votes in `counters/petition`.
3. **Ghost Counter Insertion**: Adding a new, random key `maybe` to the atomic counter document.
4. **Self-Approval of Stories**: Submitting a testimonial story with `"approved": true` from the client to bypass moderation.
5. **Over-Sized Stories**: Submitting a testimonial with a `story` string larger than 2000 characters to trigger memory exhaustion or layout breaks.
6. **Malicious HTML/Script injection**: Submitting testimonial scripts in `name` or `story` fields.
7. **Anonymous ID Hijacking**: Writing a vote record with a spoofed `userId` belonging to another user.
8. **Double-Voting Bypass**: Submitting multiple votes with the same `userId` or changing an existing choice.
9. **Story Modification**: Client attempting to edit someone else's story in the `stories` collection.
10. **Story Deletion**: Normal user attempting to delete a pending or approved story.
11. **Pending Story Scraping**: Normal user running a query on `/stories` to view unapproved testimonials.
12. **Foreign Fields Injection**: Injecting administrative fields like `role: "admin"` into user-submitted data.

---

## 3. Test Coverage & Verification

To verify that these "Dirty Dozen" payloads fail, we configure standard Firebase Security Rules (`firestore.rules`) and route all mutations through secure, rate-limited backend routes while enforcing strict constraints on the client.

### Firebase Security Rules Design:
- **Default Deny**: `match /{document=**} { allow read, write: if false; }`
- **Counters**: `allow read: if true; allow write: if false;` (Clients can only read, write is server-exclusive)
- **Votes**: `allow read: if false; allow write: if false;` (Completely private to the server)
- **Stories**:
  - `allow create: if false;` (All submissions must go through server-side verification to handle captcha & spam prevention)
  - `allow read: if resource.data.approved == true;` (Normal clients can only read approved stories)
  - `allow update, delete: if false;` (Modifications/moderations must be handled securely by the API server using admin-credentials)
