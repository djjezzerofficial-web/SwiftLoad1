# SwiftLoad Architecture Report

## Summary
SwiftLoad is currently a dual-surface prototype: a React/Vite web app in `src/` and a separate Jetpack Compose Android app in `android/`. The repository has strong product intent, but most user-facing flows are still simulated with local state, mock data, or placeholder authentication rather than end-to-end Firebase-backed behavior.

## Current Architecture
- The web app boots from `src/main.tsx` into `src/App.tsx` and renders a dashboard-style shell with sidebar navigation, an IDE-style inspector, and multiple feature panels.
- Web feature state is driven primarily by `src/services/apiService.ts`, which stores in-memory mock tasks, trucks, marketplace posts, escrow activity, and extensions.
- Firebase wiring exists in `src/firebase.ts`, and Firestore access is abstracted in `src/services/dbService.ts`, but the app can fall back to localStorage when Firebase is marked as a placeholder.
- Shared domain models live in `src/types.ts`, and they already describe the core freight domain: users, loads, bids, disputes, fleet posts, messages, news feed posts, and GPS coordinates.
- The Android app has its own Compose entrypoint in `android/app/src/main/java/com/kalahari/loadmate/MainActivity.kt`, but the activity currently defines empty local composable stubs that shadow the real screen implementations.

## What Is Real Today
- Web app layout and navigation are real.
- Domain types for freight, escrow, marketplace, and profile data are mostly defined.
- Firebase Auth and Firestore client packages are present.
- Firestore rules exist and default-deny by default.
- Android UI scaffolding and navigation exist.

## What Is Still Mocked Or Simulated
- Authentication is simulated through `apiService.authenticate()` on the web and through local state in Android view models.
- Trust score changes, load progression, messaging, document handling, escrow activity, and marketplace behavior are mostly simulated with timers and local arrays.
- Load persistence is not yet a single authoritative Firestore-backed source of truth.
- Maps and live tracking are represented visually, but not connected to live telemetry.
- AI matching is not implemented beyond simulated signals and placeholder dependencies.

## Architectural Strengths
- The repo already has a clear domain language and consistent freight-oriented data model.
- The feature surface is split cleanly enough to support phased implementation.
- The Firestore service layer is separated from UI rendering.
- Security intent is documented in both `FIRESTORE.md` and `security_spec.md`.

## Architectural Risks
- Web and Android are not yet aligned to the same backend contract.
- The current Firestore rules do not fully enforce the stronger invariants described in the security spec.
- Local mock state and Firestore state can diverge unless one source of truth is chosen per phase.
- The Android entrypoint currently obscures the actual screen implementations with local stubs, which will make feature work appear present while rendering blank content.
- The repo currently has build issues in both the Android and web toolchains, so implementation work needs a build-unblock step before feature work can be trusted.

## Recommended Direction
Use Firestore as the system of record for identity, loads, bids, disputes, and marketplace activity. Keep UI-only simulations only where they explicitly represent previews or non-authoritative visualizations, and phase those out as soon as the real backend flow is available.
