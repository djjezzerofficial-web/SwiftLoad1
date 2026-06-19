# SwiftLoad Firestore Schema

This schema is the normalized target shape inferred from `src/types.ts`, `FIRESTORE.md`, `security_spec.md`, `src/services/dbService.ts`, and `firestore.rules`.

## Design Principles
- `users` is the identity and role anchor.
- `loads` is the primary operational object.
- `bids`, `disputes`, `messages`, and `documents` hang off the owning load or post.
- Roles and verification should be authoritative in the backend, with client mirrors used only for display.
- Use server timestamps for created and updated audit fields.

## Collections

### `users/{uid}`
Profile and authorization record for a Firebase-authenticated user.

Suggested fields:
- `userId`: string
- `fullName`: string
- `companyName`: string | null
- `email`: string
- `phone`: string | null
- `role`: `individual_shipper` | `corporate_shipper` | `owner_driver` | `fleet_manager` | `admin`
- `kycStatus`: `pending` | `verified` | `rejected`
- `trustScore`: number
- `createdAt`: timestamp
- `updatedAt`: timestamp
- `ownerUid`: string
- `emailVerified`: boolean
- `lastLoginAt`: timestamp | null
- `verification`: map
  - `driverLicense`: string | null
  - `nationalId`: string | null
  - `businessRegistration`: string | null
  - `roadworthyCert`: string | null
  - `insurancePolicy`: string | null

Recommended subcollections:
- `users/{uid}/sessions/{sessionId}` for audit/session history if needed.
- `users/{uid}/documents/{documentId}` for uploaded KYC references if not stored in Storage metadata alone.

### `loads/{loadId}`
Freight shipment record and escrow workflow root.

Suggested fields:
- `loadId`: string
- `shipperId`: string
- `carrierId`: string | null
- `cargoType`: string
- `weightTons`: number
- `vehicleType`: string
- `bodyType`: string | null
- `pickupLocation`: string
- `deliveryLocation`: string
- `earliestPickupDate`: string | timestamp
- `openingPrice`: number
- `fmvRangeLower`: number | null
- `fmvRangeUpper`: number | null
- `agreedPrice`: number | null
- `paymentMethod`: string | null
- `escrowReference`: string | null
- `trackingGps`: map | null
- `podPhotoUrl`: string | null
- `podVerifiedAt`: timestamp | null
- `status`: `pending` | `bidding` | `assigned` | `escrow_locked` | `collected` | `delivered` | `confirmed` | `disputed`
- `createdAt`: timestamp
- `updatedAt`: timestamp
- `ownerUid`: string

Recommended subcollections:
- `loads/{loadId}/bids/{bidId}`
- `loads/{loadId}/events/{eventId}` for immutable lifecycle audit events
- `loads/{loadId}/documents/{documentId}` for POD, clearance, and supporting files

### `loads/{loadId}/bids/{bidId}`
Carrier bids for a specific load.

Suggested fields:
- `bidId`: string
- `loadId`: string
- `carrierId`: string
- `carrierName`: string
- `carrierTrustScore`: number
- `bidAmount`: number
- `etaHours`: number
- `status`: `pending` | `accepted` | `rejected` | `countered`
- `createdAt`: timestamp
- `updatedAt`: timestamp | null
- `ownerUid`: string

### `disputes/{disputeId}`
Exception handling and arbitration records.

Suggested fields:
- `disputeId`: string
- `loadId`: string
- `createdBy`: string
- `reason`: string
- `evidenceUrl`: string | null
- `status`: `active` | `arbitrating` | `resolved`
- `resolution`: string | null
- `createdAt`: timestamp
- `updatedAt`: timestamp
- `ownerUid`: string

### `fleet_posts/{postId}`
Return-load, driver-wanted, or truck-for-rent marketplace record.

Suggested fields:
- `postId`: string
- `userId`: string
- `userName`: string
- `userEmail`: string
- `userRole`: string
- `type`: `driver_wanted` | `truck_for_rent`
- `title`: string
- `vehicleType`: string
- `locationType`: string
- `duration`: string
- `experienceRequiredOrOffered`: string
- `rateBwp`: number
- `vehicleSpec`: string | null
- `driverRequirements`: string | null
- `verificationStatus`: `unverified` | `uploaded` | `verified` | `rejected`
- `createdAt`: timestamp
- `updatedAt`: timestamp
- `ownerUid`: string

Subcollections:
- `fleet_posts/{postId}/messages/{messageId}`

### `fleet_posts/{postId}/messages/{messageId}`
Marketplace conversation threads.

Suggested fields:
- `messageId`: string
- `postId`: string
- `senderId`: string
- `receiverId`: string
- `senderName`: string
- `content`: string
- `createdAt`: timestamp
- `ownerUid`: string

### `news_feed/{postId}`
Broadcast feed for available loads, truck rentals, and driver-needed ads.

Suggested fields:
- `postId`: string
- `userId`: string
- `userName`: string
- `userEmail`: string
- `category`: `available_load` | `truck_for_rent` | `driver_needed`
- `title`: string
- `content`: string
- `origin`: string | null
- `destination`: string | null
- `cargoType`: string | null
- `weightTons`: number | null
- `rateBwp`: number | null
- `experienceRequired`: string | null
- `licenseClass`: string | null
- `duration`: string | null
- `likes`: string[]
- `createdAt`: timestamp
- `updatedAt`: timestamp
- `ownerUid`: string

## Indexes To Add
- `loads` by `shipperId` and `createdAt`
- `loads` by `carrierId` and `status`
- `loads/{loadId}/bids` by `status` and `createdAt`
- `disputes` by `status` and `createdAt`
- `fleet_posts` by `type` and `createdAt`
- `news_feed` by `category` and `createdAt`

## Notes On Current Code Mismatch
- `dbService.ts` currently stores several collections in localStorage fallback mode instead of Firestore.
- `FIRESTORE.md` describes `projects` and `tasks`, but the runtime code actually revolves around `loads`, `bids`, and `disputes`.
- The schema above should be treated as the canonical operational model for the next implementation phase.
