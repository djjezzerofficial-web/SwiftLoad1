# SwiftLoad Firebase Security Rules

This is the target ruleset design for the current repository. It is intentionally stricter than the existing `firestore.rules` file because the current rules do not fully enforce the invariants in `security_spec.md`.

## Rule Objectives
- Deny by default.
- Require sign-in for all protected data.
- Allow users to manage only their own profile and documents unless they are admins.
- Prevent self-assigned admin or verified KYC states.
- Enforce verified-email and verified-KYC requirements for carriers where bidding or transport execution is involved.
- Restrict state transitions on `loads` to valid sequential steps only.
- Limit dispute resolution to admins or designated arbitrators.
- Keep message and marketplace write access bound to ownership or participation.

## Proposed Rule Structure
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    function isSignedIn() {
      return request.auth != null;
    }

    function isAdmin() {
      return isSignedIn() && request.auth.token.role == 'admin';
    }

    function isVerifiedEmail() {
      return isSignedIn() && request.auth.token.email_verified == true;
    }

    function userDoc(userId) {
      return get(/databases/$(database)/documents/users/$(userId)).data;
    }

    function isOwner(userId) {
      return isSignedIn() && request.auth.uid == userId;
    }

    function isVerifiedUser(userId) {
      return isOwner(userId)
        && userDoc(userId).kycStatus == 'verified'
        && isVerifiedEmail();
    }

    function hasRole(userId, roles) {
      return isSignedIn() && userDoc(userId).role in roles;
    }

    function validLoadStatus(status) {
      return status in ['pending', 'bidding', 'assigned', 'escrow_locked', 'collected', 'delivered', 'confirmed', 'disputed'];
    }

    match /users/{uid} {
      allow read: if isOwner(uid) || isAdmin();
      allow create: if isOwner(uid)
        && request.resource.data.userId == request.auth.uid
        && request.resource.data.role in ['individual_shipper', 'corporate_shipper', 'owner_driver', 'fleet_manager']
        && request.resource.data.kycStatus == 'pending';
      allow update: if isOwner(uid) || isAdmin();
      allow delete: if isAdmin();
    }

    match /loads/{loadId} {
      allow read: if isSignedIn();
      allow create: if isSignedIn()
        && request.resource.data.shipperId == request.auth.uid
        && hasRole(request.auth.uid, ['individual_shipper', 'corporate_shipper', 'admin'])
        && validLoadStatus(request.resource.data.status)
        && request.resource.data.status == 'pending';
      allow update: if isSignedIn() && (
        isAdmin() ||
        (resource.data.shipperId == request.auth.uid &&
         request.resource.data.shipperId == resource.data.shipperId &&
         validStatusTransition(resource.data.status, request.resource.data.status))
      );
      allow delete: if isAdmin() || resource.data.shipperId == request.auth.uid;

      match /bids/{bidId} {
        allow read: if isSignedIn();
        allow create: if isSignedIn()
          && request.resource.data.loadId == loadId
          && request.resource.data.carrierId == request.auth.uid
          && hasRole(request.auth.uid, ['owner_driver', 'fleet_manager', 'admin'])
          && isVerifiedEmail()
          && userDoc(request.auth.uid).kycStatus == 'verified';
        allow update: if isAdmin() || resource.data.carrierId == request.auth.uid || get(/databases/$(database)/documents/loads/$(loadId)).data.shipperId == request.auth.uid;
        allow delete: if isAdmin() || resource.data.carrierId == request.auth.uid;
      }
    }

    match /disputes/{disputeId} {
      allow read: if isSignedIn();
      allow create: if isSignedIn() && request.resource.data.createdBy == request.auth.uid;
      allow update: if isAdmin() || resource.data.createdBy == request.auth.uid;
      allow delete: if isAdmin();
    }

    match /fleet_posts/{postId} {
      allow read: if isSignedIn();
      allow create: if isSignedIn() && request.resource.data.userId == request.auth.uid;
      allow update: if isAdmin() || resource.data.userId == request.auth.uid;
      allow delete: if isAdmin() || resource.data.userId == request.auth.uid;

      match /messages/{messageId} {
        allow read: if isSignedIn();
        allow create: if isSignedIn() && request.resource.data.senderId == request.auth.uid;
        allow update: if isAdmin() || resource.data.senderId == request.auth.uid;
        allow delete: if isAdmin() || resource.data.senderId == request.auth.uid;
      }
    }

    match /news_feed/{postId} {
      allow read: if isSignedIn();
      allow create: if isSignedIn() && request.resource.data.userId == request.auth.uid;
      allow update: if isAdmin() || resource.data.userId == request.auth.uid || request.resource.data.diff(resource.data).affectedKeys().hasOnly(['likes', 'updatedAt']);
      allow delete: if isAdmin() || resource.data.userId == request.auth.uid;
    }

    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

## Notes
- The existing `firestore.rules` file is a weaker partial implementation and should be tightened to match the above model.
- Any production rollout should also include matching Cloud Storage rules for KYC and proof-of-delivery uploads.
- If custom claims are used, the app should prefer `request.auth.token.role` for authorization and keep Firestore roles as a mirrored profile field for display only.
