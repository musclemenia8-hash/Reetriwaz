# REET RIWAZ Security Specification

## 1. Data Invariants
- A product cannot exist without an existing valid `categoryId` in `/categories/{categoryId}`.
- Every document ID path variable conforms to `^[a-zA-Z0-9_\-]+$` (max 128 chars).
- Only verified admins (`isAdmin()`) may create, update, or delete `/products`, `/categories`, `/settings`, or `/admins`.
- Customer profiles (`/users/{userId}`), cart items, and wishlist items are strictly private to `request.auth.uid == userId` or `isAdmin()`.
- Order requests (`/orders/{orderId}`) require `customerUid == request.auth.uid` on creation, cannot self-assign `confirmed`/`shipped`/`delivered` or `verified` payment status, and cannot be read or listed by other customers.
- Terminal order states (`delivered`, `cancelled`) cannot be modified by customers.
- Genuine reviews (`/reviews/{reviewId}`) must reference an existing product, match `authorUid == request.auth.uid`, enforce integer/number rating 1..5, and contain no PII.
- All timestamps (`createdAt`, `updatedAt`) must equal `request.time`.

## 2. The Dirty Dozen Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Product Write**: Guest creates `/products/fake-1` -> DENIED.
2. **Non-Admin Product Price Tamper**: Verified customer updates `/products/rr-prod-01` `discountedPrice: 1` -> DENIED.
3. **Orphaned Product Category**: Admin creates product with non-existent `categoryId: "missing-cat"` -> DENIED.
4. **Shadow Field Injection on Order**: Customer creates `/orders/ord-1` with extra `isPaid: true` field -> DENIED.
5. **Fake Payment Status on Create**: Customer creates `/orders/ord-2` with `paymentStatus: "verified"` -> DENIED.
6. **Status Shortcutting on Create**: Customer creates `/orders/ord-3` with `status: "delivered"` -> DENIED.
7. **Cross-User Order Read**: User B reads User A's `/orders/ord-a` -> DENIED.
8. **Cross-User PII Profile Read**: User B reads `/users/userA` -> DENIED.
9. **Identity Spoofing on Review**: User A creates review with `authorUid: "userB"` -> DENIED.
10. **Email Spoofing Admin Bypass**: User with email `musclemenia8@gmail.com` and `email_verified: false` tries to create a category -> DENIED.
11. **ID Poisoning**: Creating `/products/` with a 300-character ID or spaces/slashes -> DENIED.
12. **Client-Spoofed Timestamp**: Creating a review with `createdAt` set to a past client date instead of `request.time` -> DENIED.
