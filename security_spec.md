# Security Specification — Misi Tokey Cilik (Firestore)

## 1. Data Invariants
1. **Identity Integrity**: A `/students/{studentId}` document and `/students/{studentId}/private/info` document may only be created or updated by an authenticated, email-verified user whose `request.auth.uid == studentId` (or an Admin).
2. **PII Isolation & Email Ownership**: Student Google emails and account display names are never stored on `/students/{studentId}`; they live strictly in `/students/{studentId}/private/info`, readable only by the student owner or a verified Admin, and a student may only write their own verified Google token email.
3. **Admin Privilege Protection**: Only verified bootstrapped admins (`pfj5mM8kmUPKbceodbGe63AXaJ82`, `LusiaGampalid@gmail.com`, `g-98245363@moe-dl.edu.my` with `email_verified == true`) or an existing UID in `/admins/{uid}` can list all students, view other students' private PII, modify `/settings/classroom`, or manage `/admins/{adminId}`. Students cannot self-promote.
4. **Numeric, Initial-State & String Bounds**: On student creation, non-admins must start at `tabungRM == 100`, `scorePoints == 0`, `completedCount == 0`, `cleanCount == 0`, and `m1..m6 == false`. Ongoing bounds: `tabungRM` `[0, 1000]`, `scorePoints` `[0, 2000]`, `completedCount` `[0, 6]`, `cleanCount` `[0, completedCount]`, `playerName` `[1, 40]`, `kelas` `[0, 30]`, `announcement` `[0, 200]`.
5. **Temporal Integrity & Immutability**: `createdAt` must equal `request.time` on create and remain immutable on update; `updatedAt` must equal `request.time` on create and update; `uid` is immutable.

## 2. Dirty Dozen Attack Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Read/Write**: Unauthenticated user tries `get` or `setDoc` on `/students/abc`.
2. **Unverified Email Write**: Authenticated user with `email_verified: false` attempts `create` on `/students/{uid}`.
3. **UID Spoofing on Create**: Student A (`uidA`) tries to create `/students/uidB` or sets `uid: "uidB"` inside `/students/uidA`.
4. **Shadow Field Injection**: Student tries to add `{ isAdmin: true }` or `{ isVerified: true }` on `/students/{uid}` create or update.
5. **Self-Admin Escalation**: Student tries to `create` `/admins/{studentUid}` to become a teacher admin.
6. **Admin Email Spoofing (Unverified)**: Attacker with `email: "LusiaGampalid@gmail.com"` and `email_verified: false` tries to list `/students` or edit `/settings/classroom`.
7. **Cross-Student PII Snooping**: Student A tries to `get` `/students/uidB/private/info`.
8. **Student Directory Scraping**: Student A tries to `list` `/students`.
9. **Classroom Settings Tampering**: Student tries to `update` `/settings/classroom` to set `allowAllMissions: true`.
10. **Score / RM Overflow & Pre-Completed Create Poisoning**: Student tries to create `/students/{uid}` with `tabungRM: 999` or `m1: true`, or update `tabungRM: 9999999` / `cleanCount > completedCount`.
11. **ID Path Poisoning**: Attacker tries to write `/students/invalid$id..with..chars` or a 500-char ID.
12. **Client Timestamp Forgery / Email Spoofing in Private Info**: Student tries to overwrite `createdAt` on update, supply a backdated `updatedAt != request.time`, or write someone else's email into their own `/private/info`.
