# LoadMate SADC Freight Escrow Database & Storage Specification

This document details the Firestore Database structure and Cloud Storage policies for the LoadMate ex-ante cargo verification ecosystem.

---

## 1. Firestore Database Schema Mapping

Three primary root collections provide persistent state management for Cargo posting, driver capacity discovery, and secure escrow dispatch checkouts.

### Collection: `users`
* **Path**: `/users/{userId}`
* **Role**: Stores SADC transporter profiles, trust verification telemetry, and shipper parameters.

| Field Name | Type | Description |
| :--- | :--- | :--- |
| `userId` | `string` | Auth UID generated uniquely on registration |
| `fullName` | `string` | User registered legal identity name |
| `email` | `string` | Registered contact address |
| `role` | `string` | `'individual_shipper'` \| `'corporate_shipper'` \| `'owner_driver'` \| `'fleet_manager'` \| `'admin'` |
| `kycStatus` | `string` | Status of corporate documentation Check: `'pending'` \| `'verified'` \| `'rejected'` |
| `trustScore` | `number` | Aggregated driver reliability ratings (0 to 100) |
| `kycDocuments` | `map` | Contains string URLs of uploaded credentials (e.g. `driverLicense`, `nationalId`) |
| `phone` | `string` | SADC mobile contact |
| `createdAt` | `timestamp` | Profile registration time |

### Collection: `projects`
* **Path**: `/projects/{projectId}`
* **Role**: Represents overarching commercial contracts mapped to shipper demands.

| Field Name | Type | Description |
| :--- | :--- | :--- |
| `projectId` | `string` | Unique UUID primary key |
| `shipperId` | `string` | UID of owner shipper (FK to `/users`) |
| `title` | `string` | Title tag (e.g. "Kalahari Manganese Dispatch Loop") |
| `description` | `string` | Detailed cargo specifications |
| `budgetLimit` | `number` | Maximum allowed price limit in BWP |
| `currentCarrierId` | `string` | Assigned driver user reference (FK to `/users`) |
| `status` | `string` | Project running status: `'active'` \| `'suspended'` \| `'closed'` |
| `createdAt` | `timestamp` | contract date |

### Collection: `tasks`
* **Path**: `/tasks/{taskId}`
* **Role**: Checkpoint milestone manifests mapping single shipments inside SADC.

| Field Name | Type | Description |
| :--- | :--- | :--- |
| `taskId` | `string` | Unique manifest item ID |
| `projectId` | `string` | Parent contract ID reference (FK to `/projects`) |
| `cargoType` | `string` | Commodity definition (e.g. Copper Cathodes) |
| `weightTons` | `number` | Net tonnage |
| `pickupLocation` | `string` | Manifest pickup point |
| `deliveryLocation` | `string` | Dropoff point |
| `payoutAmount` | `number` | Escrow secured amount |
| `status` | `string` | Progress: `'pending_bids'` \| `'escrow_secured'` \| `'in_transit'` \| `'completed'` |
| `assignedTo` | `string` | Transporter driver key reference (FK to `/users`) |
| `updatedAt` | `timestamp` | Audit timeline track |

---

## 2. Optimized Indexes (`firestore.indexes.json`)

To prevent pipeline queries from crashing, the following single and composite query indices must be deployed.

```json
{
  "indexes": [
    {
      "collectionGroup": "tasks",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "projectId", "order": "ASCENDING" },
        { "fieldPath": "status", "order": "ASCENDING" }
      ]
    },
    {
      "collectionGroup": "projects",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "shipperId", "order": "ASCENDING" },
        { "fieldPath": "createdAt", "order": "DESCENDING" }
      ]
    }
  ]
}
```

---

## 3. Firebase Cloud Storage Security Rules

These rules prevent third party profiles from executing unauthorized directory read-writes of personal KYC/POD files.

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    
    // User KYC upload isolation
    match /users/{userId}/kyc/{fileName} {
      // Users can modify only their own verification files
      allow read, write: if request.auth != null && request.auth.uid == userId;
      // Compliance check agents can audit the registration documents
      allow read: if request.auth != null && request.auth.token.role == "admin";
    }

    // Proof of Delivery cargo verification access
    match /projects/{projectId}/proofs/{fileName} {
      // Authenticated SADC participants can view transit status
      allow read: if request.auth != null;
      // Only the assigned transporter driver can sign off files
      allow write: if request.auth != null && 
        request.auth.uid == request.resource.metadata.carrierId;
    }
  }
}
```

---

## 4. Client SDK Upload & Retrieval Code Spec

Direct integration snippets using Modular Web SDK (v10+):

```typescript
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';

const storage = getStorage();

/**
 * Encapsulated file uploader for certified transport drivers
 */
export async function uploadProofOfDelivery(
  projectId: string, 
  carrierId: string, 
  file: File
): Promise<string> {
  // 1. Establish isolated storage reference
  const fileRef = ref(storage, `projects/${projectId}/proofs/${file.name}`);

  // 2. Setup secure metadata tags conforming to security rules
  const metadata = {
    contentType: file.type,
    customMetadata: {
      'escrowProjectRef': projectId,
      'carrierId': carrierId,
      'uploadTimestamp': new Date().toISOString()
    }
  };

  try {
    // 3. Initiate binary write task
    const snapshot = await uploadBytes(fileRef, file, metadata);
    console.log('Proof of Delivery binary saved on Firebase Cloud Storage!');

    // 4. Retrieve download reference link
    const downloadUrl = await getDownloadURL(snapshot.ref);
    return downloadUrl;
  } catch (error) {
    console.error('Failed to commit binary file to SADC Storage bucket:', error);
    throw error;
  }
}
```
