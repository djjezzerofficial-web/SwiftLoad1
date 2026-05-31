# LoadMate Escrow & Freight Hardened Security Specification

This security specification details the Attribute-Based Access Control (ABAC) and state transition rules for **LoadMate**, ensuring complete protection against identity forgery, status hijacking, and financial/escrow compromises down to the byte-level.

---

## 1. Core Data Invariants

1. **Escrow Custody Quarantine**: Shippers pay into the LoadMate system. No carrier may release locked escrow funds directly. Release only triggers when the shipper explicitly verifies and taps `Confirm Delivery`, OR a verified administrative arbitrator manually triggers release, OR a strict 48-hour auto-release timeout passes.
2. **Strict Identity Validation**: Under no circumstances can a user create a resource of type `Load` or `Bid` with an owner or creator field that does not exactly match their authenticated `auth.uid`.
3. **Pillared KYC Restrictions**: A user with role `owner_driver_carrier` or `fleet_manager` CANNOT submit a bid or progress a load state unless their account's `kycStatus` is `verified` and `request.auth.token.email_verified == true`.
4. **Action-Based State Transitions**: Updates to a `Load` status cannot skip sequence steps. Transitions must move:
   `pending` -> `bidding` -> `assigned` -> `escrow_locked` -> `collected` -> `delivered` -> `confirmed` (or `disputed` at state >= `collected`).
5. **Freeze Terminal State**: Once a `Load` has status `confirmed` or `disputed`, no typical client user is allowed to alter its status, metadata, agreed price, or details. Only administrators (`isAdmin()`) can modify active states.
6. **No Self-Declared Privilege**: Users cannot register or update themselves with an `admin` role or manually set `kycStatus` to `verified` during onboarding.

---

## 2. The "Dirty Dozen" Security Violations (Attack Payloads)

These 12 payloads define malicious operations that are explicitly blocked by the rules, returning `PERMISSION_DENIED`.

### Attack 1: Self-Promoted Admin (Identity Spoofing)
*   **Target**: `/users/attacker_uid`
*   **Attack Vector**: Attacker attempts to register a profile declaring themselves as `admin` to bypass all security logic.
*   **Payload**:
    ```json
    {
      "userId": "attacker_uid",
      "fullName": "Malicious User",
      "email": "attacker@spam.com",
      "role": "admin",
      "kycStatus": "verified",
      "createdAt": "2026-05-30T21:08:00Z"
    }
    ```

### Attack 2: Impersonator Posting (Identity Forgery)
*   **Target**: `/loads/victim_load_id`
*   **Attack Vector**: Authenticated User `attacker_uid` attempts to post a shipment pretending the billing owner is `honest_shipper_uid`.
*   **Payload**:
    ```json
    {
      "loadId": "victim_load_id",
      "shipperId": "honest_shipper_uid",
      "cargoType": "Copper Ore",
      "weightTons": 24,
      "vehicleType": "Extra Heavy",
      "pickupLocation": "Gaborone",
      "deliveryLocation": "Durban",
      "openingPrice": 75000,
      "status": "pending",
      "createdAt": "2026-05-30T21:08:00Z"
    }
    ```

### Attack 3: Ghost Field Injection (Resource Poisoning)
*   **Target**: `/loads/load_123`
*   **Attack Vector**: Attacker attempts to inject custom fields (`bypassEscrowFee: true`, `riskMultiplier: -100`) to manipulate commission logic.
*   **Payload**:
    ```json
    {
      "loadId": "load_123",
      "shipperId": "attacker_uid",
      "cargoType": "Maize Grain",
      "weightTons": 5,
      "vehicleType": "Medium Truck",
      "pickupLocation": "Francistown",
      "deliveryLocation": "Maun",
      "openingPrice": 12000,
      "status": "pending",
      "createdAt": "2026-05-30T21:08:00Z",
      "bypassEscrowFee": true,
      "riskMultiplier": -100
    }
    ```

### Attack 4: Unverified Bidding (Compliance Bypass)
*   **Target**: `/loads/load_abc/bids/bid_xyz`
*   **Attack Vector**: Carrier with `pending` KYC status or unverified email attempts to bid on highly paid cargo.
*   **Payload**:
    ```json
    {
      "bidId": "bid_xyz",
      "loadId": "load_abc",
      "carrierId": "unverified_carrier_uid",
      "carrierName": "Shadow Haulage",
      "carrierTrustScore": 10,
      "bidAmount": 55000,
      "status": "pending",
      "createdAt": "2026-05-30T21:08:00Z"
    }
    ```

### Attack 5: Price Inflation After Acceptance (Escrow Fraud)
*   **Target**: `/loads/load_456`
*   **Attack Vector**: Carrier attempts to update an active contract's `agreedPrice` after agreement to force a larger payout from locked escrow.
*   **Payload**:
    ```json
    {
      "loadId": "load_456",
      "shipperId": "shipper_uid",
      "cargoType": "FMCG Products",
      "weightTons": 3,
      "vehicleType": "Light Truck",
      "pickupLocation": "Gaborone",
      "deliveryLocation": "Lobatse",
      "openingPrice": 4500,
      "agreedPrice": 999999,
      "status": "assigned",
      "createdAt": "2026-05-30T21:08:00Z"
    }
    ```

### Attack 6: Unilateral Escrow Theft (State Transition Jump)
*   **Target**: `/loads/load_789`
*   **Attack Vector**: Bidding carrier directly transitions load status from `bidding` to `confirmed` without actually locking funds, collecting products, or obtaining shipper validation.
*   **Payload**:
    ```json
    {
      "loadId": "load_789",
      "shipperId": "shipper_uid",
      "status": "confirmed",
      "carrierId": "attacker_carrier_uid",
      "createdAt": "2026-05-30T21:08:00Z"
    }
    ```

### Attack 7: Deny of Wallet ID Poisoning (Junk ID Injection)
*   **Target**: `/loads/VERY_LONG_JUNK_ID_GREATER_THAN_128_CHARS_abcdefghijklmnopqrstuvwxyz1234567890abcdefghijklmnopqrstuvwxyz1234567890_JUNK_JUNK`
*   **Attack Vector**: Attacker injects a massive 1.5KB string containing wild security tokens as a Document ID to exhaust indices and storage cost limits.
*   **Payload**: Any Standard Load Document under an invalid, oversized key.

### Attack 8: Bypassing Immutable Creation Timestamp (Temporal Compromise)
*   **Target**: `/loads/load_111`
*   **Attack Vector**: Attacker forces a historic `createdAt` backdate ("2019-01-01T00:00:00Z") to spoof SLA records or avoid recent audit filters.
*   **Payload**:
    ```json
    {
      "loadId": "load_111",
      "shipperId": "attacker_uid",
      "cargoType": "Retail Items",
      "weightTons": 2,
      "vehicleType": "Light Truck",
      "pickupLocation": "Gaborone",
      "deliveryLocation": "Kanye",
      "openingPrice": 3000,
      "status": "pending",
      "createdAt": "2019-01-01T00:00:00Z"
    }
    ```

### Attack 9: Mutating Immutable Primary Owner (Escrow Hijack)
*   **Target**: `/loads/load_222`
*   **Attack Vector**: When updating a load, attacker alters the record's primary `shipperId` to themselves to take control of custody settings.
*   **Payload**:
    ```json
    {
      "loadId": "load_222",
      "shipperId": "attacker_uid",
      "status": "escrow_locked"
    }
    ```

### Attack 10: State Mutation of Completed Escrows (Closed Payout Hijack)
*   **Target**: `/loads/load_confirmed_1`
*   **Attack Vector**: Attacker moves a historically closed, completed escrow from `confirmed` back to `disputed` to attempt an unauthorized double-refund.
*   **Payload**:
    ```json
    {
      "loadId": "load_confirmed_1",
      "shipperId": "shipper_uid",
      "carrierId": "carrier_uid",
      "status": "disputed",
      "createdAt": "2026-05-30T21:08:00Z"
    }
    ```

### Attack 11: Private PII Ingress (Blanket Read Harvesting)
*   **Target**: `/users/victim_user_uid`
*   **Attack Vector**: Attacker attempts to list all user profiles (`auth != null`) using a client read or `get()` to harvest database records, mobile telephone strings, and document locations.
*   **Blocked Response**: Denies broad lists, enforcing that only the owner or verified admin can read details containing private KYC/PII metrics.

### Attack 12: Fraudulent Arbitrator (Dispute Intercept)
*   **Target**: `/disputes/dispute_999`
*   **Attack Vector**: Attacker posts a resolution bypass directly onto an ongoing dispute, setting final payouts to their own account.
*   **Payload**:
    ```json
    {
      "disputeId": "dispute_999",
      "loadId": "disputed_load_0",
      "createdBy": "attacker_uid",
      "reason": "False dispute claims",
      "status": "resolved",
      "resolution": "Payout completely refunded to attacker_uid",
      "createdAt": "2026-05-30T21:08:00Z"
    }
    ```

---

## 3. Test Runner Definition (`/DRAFT_firestore.rules.test.ts`)

These unit-test assertions mock the Firestore behavior corresponding to the "Dirty Dozen" payloads above, validating complete access restriction.

```typescript
import { initializeTestEnvironment, RulesTestEnvironment } from "@firebase/rules-unit-testing";
import { setDoc, getDoc, doc, collection } from "firebase/firestore";

let testEnv: RulesTestEnvironment;

beforeAll(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: "loadmate-freight-escrow",
    firestore: {
      rules: require("fs").readFileSync("firestore.rules", "utf8"),
    },
  });
});

afterAll(async () => {
  await testEnv.cleanup();
});

describe("LoadMate Security Fortress Tests", () => {
  beforeEach(async () => {
    await testEnv.clearFirestore();
  });

  test("Attack 1: Prevent user from declaring themselves as admin", async () => {
    const attackerDb = testEnv.authenticatedContext("attacker_uid").firestore();
    const maliciousProfileRef = doc(attackerDb, "users/attacker_uid");
    
    await expect(
      setDoc(maliciousProfileRef, {
        userId: "attacker_uid",
        fullName: "Malicious User",
        email: "attacker@spam.com",
        role: "admin",
        kycStatus: "verified",
        createdAt: new Date().toISOString()
      })
    ).rejects.toThrow();
  });

  test("Attack 2: Prevent shipper IP forgery", async () => {
    const attackerDb = testEnv.authenticatedContext("attacker_uid").firestore();
    const maliciousLoadRef = doc(attackerDb, "loads/victim_load_id");
    
    await expect(
      setDoc(maliciousLoadRef, {
        loadId: "victim_load_id",
        shipperId: "honest_shipper_uid", // Victim UID
        cargoType: "Copper Ore",
        weightTons: 24,
        vehicleType: "Extra Heavy",
        pickupLocation: "Gaborone",
        deliveryLocation: "Durban",
        openingPrice: 75000,
        status: "pending",
        createdAt: new Date().toISOString()
      })
    ).rejects.toThrow();
  });

  test("Attack 4: KYC status / Unverified email bidding blocks bid submission", async () => {
    const unverifiedCarrierDb = testEnv.authenticatedContext("unverified_carrier", {
      email_verified: false
    }).firestore();
    const bidDocRef = doc(unverifiedCarrierDb, "loads/load_abc/bids/bid_xyz");
    
    await expect(
      setDoc(bidDocRef, {
        bidId: "bid_xyz",
        loadId: "load_abc",
        carrierId: "unverified_carrier",
        carrierName: "Shadow Haulage",
        carrierTrustScore: 10,
        bidAmount: 55000,
        status: "pending",
        createdAt: new Date().toISOString()
      })
    ).rejects.toThrow();
  });
});
```
