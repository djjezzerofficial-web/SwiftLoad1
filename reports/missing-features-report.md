# SwiftLoad Missing Features Report

## Phase 1 Gaps: Firebase Authentication, Firestore Schema, Security Rules, User Roles
- No production Firebase Auth flow is wired through the main web experience; the current web login path is simulated in `src/services/apiService.ts`.
- Android authentication is still local-state driven and does not persist a Firebase session.
- Custom claims or equivalent role provisioning are not implemented for `individual_shipper`, `corporate_shipper`, `owner_driver`, `fleet_manager`, and `admin`.
- The Firestore schema exists in documentation, but the runtime services still write a partial subset of fields and rely on localStorage fallbacks.
- Security rules are present, but they do not yet enforce the stronger invariants from `security_spec.md`, including verified-email gating, immutable ownership, and state transition control.

## Phase 2 Gaps: Load Posting And Carrier Verification
- Load posting is UI-present but not yet an authoritative Firestore workflow.
- Carrier verification/KYC is not yet tied to an enforced approval state before bidding or posting privileged data.
- Required verification artifacts such as license, roadworthy, insurance, and identity documents are only simulated in the UI.
- There is no clear approval workflow for shipper/carrier onboarding, review, rejection, or re-verification.

## Phase 3 Gaps: Return-Load Marketplace
- Marketplace listings are currently fed by mock collections and static demo content rather than real filtering and search over Firestore.
- There is no dedicated return-load matching engine that reuses live load, route, or carrier availability data.
- Ranking, availability, and lead-time logic are not yet backed by persisted operational data.

## Phase 4 Gaps: AI Load Matching
- The repo includes AI-adjacent dependencies, but no deterministic AI matching pipeline is present.
- There is no load-to-carrier scoring service, route affinity model, or explainability layer.
- Trust score simulation is not a substitute for a true recommendation or matching system.

## Phase 5 Gaps: Maps And Live Tracking
- GPS coordinates exist in the domain types, but there is no real device telemetry ingestion path.
- Map rendering is simulated and not integrated with a live location stream.
- Proof-of-delivery and transit confirmation are represented visually, but not tied to live geofenced state changes.

## Platform And Delivery Gaps
- There are no repo-local automated web tests today.
- Android build configuration is currently broken before source compilation.
- The web production build is currently blocked by a native dependency binding issue in the installed toolchain.
- There is no documented CI pipeline enforcing lint, build, and test gates before merge.

## Highest-Priority Fixes
1. Establish a single Firebase-authenticated session model and role source of truth.
2. Normalize Firestore schema writes to the shared domain model.
3. Replace local mock persistence with backend persistence for loads, bids, disputes, and profiles.
4. Enforce verification and state transitions in rules, not only in the UI.
5. Unblock Android and web builds before adding more phase logic.
