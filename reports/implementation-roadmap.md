# SwiftLoad Implementation Roadmap

## Delivery Strategy
Build in phases and treat the current repo as a prototype that needs build stabilization before feature hardening. Each phase should end with a clean test run and a commit.

## Phase 0: Unblock The Build
Goal: make the repository buildable before feature work.

Tasks:
- Fix the Android Gradle setup so `:app:compileDebugKotlin` can run.
- Resolve the web build environment issue caused by the Tailwind native binding.
- Add or restore a minimal automated test command for both web and Android.

Exit criteria:
- `npm run lint` passes.
- `npm run build` passes.
- Android compile succeeds.
- A baseline test command exists for each surface.

## Phase 1: Firebase Authentication, Firestore Schema, Security Rules, User Roles
Goal: establish identity and authorization as the platform foundation.

Tasks:
- Replace simulated web login with Firebase Authentication.
- Wire Android auth to the same Firebase project and session model.
- Introduce custom claims or an equivalent role provisioning flow for shipper, carrier, fleet, and admin roles.
- Normalize Firestore writes to the canonical schema in `reports/firestore-schema.md`.
- Tighten Firestore rules to enforce ownership, verified email, KYC status, and immutable transition rules.
- Remove localStorage as an authoritative data source.

Exit criteria:
- A signed-in user can create and read only the data allowed by their role.
- User profiles are created in Firestore on first auth.
- Security rules reject forged role or owner values.
- Phase 1 changes are committed after tests pass.

## Phase 2: Load Posting And Carrier Verification
Goal: make the primary freight workflow real.

Tasks:
- Persist load posting to Firestore.
- Implement carrier verification and KYC review states.
- Enforce verified-email and verified-KYC requirements for carriers.
- Add load lifecycle actions for posting, bidding, assigning, and escrow locking.

Exit criteria:
- Shippers can publish loads to Firestore.
- Carriers can submit bids only after verification.
- Load lifecycle transitions are state-safe.

## Phase 3: Return-Load Marketplace
Goal: turn marketplace browsing into a searchable operational marketplace.

Tasks:
- Add query-backed filtering and ranking for return loads.
- Persist marketplace posts and conversations.
- Link marketplace listings to user roles and verification state.

Exit criteria:
- Marketplace data comes from Firestore queries.
- Listings, messages, and search are durable and role-aware.

## Phase 4: AI Load Matching
Goal: introduce matching intelligence on top of clean data.

Tasks:
- Build a scoring service for load-to-carrier matching.
- Use route, vehicle type, trust score, timing, and verification inputs.
- Add explanations for match recommendations.

Exit criteria:
- Match ranking is reproducible and explainable.
- AI output is advisory, not a security boundary.

## Phase 5: Maps And Live Tracking
Goal: connect the platform to live operational visibility.

Tasks:
- Ingest GPS updates from carriers.
- Render map and route telemetry from Firestore or a realtime stream.
- Tie proof-of-delivery and delivery confirmation to live state changes.

Exit criteria:
- Live tracking is visible on both web and Android.
- POD completion updates the load state automatically or through verified approval.

## Commit Policy
- Commit after each phase.
- Run tests before each commit.
- Keep each phase focused so regressions are easy to isolate.

## Recommended Next Sequence
1. Fix build blockers.
2. Implement Phase 1 auth and schema.
3. Add tests for rules and user-role enforcement.
4. Commit Phase 1.
