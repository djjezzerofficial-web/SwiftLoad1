import React, { useState } from 'react';
import { Database, FolderKanban, ShieldCheck, HardDrive, Code, Key, Copy, Check, FileText, Settings, ListCollapse } from 'lucide-react';

export default function DatabaseStorageDoc() {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const triggerCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const usersSchema = `{
  "users": {
    "collection_type": "Root Collection",
    "description": "Certified Freight Shippers, Carrier Transporters, and DRTS Administrators.",
    "document_structure": {
      "userId": "string (Auth UID Primary Key)",
      "fullName": "string",
      "companyName": "string (optional)",
      "email": "string (unique index)",
      "role": "string ('individual_shipper' | 'corporate_shipper' | 'owner_driver' | 'fleet_manager' | 'admin')",
      "kycStatus": "string ('pending' | 'verified' | 'rejected')",
      "kycDocuments": {
        "nationalId": "string (Storage URL / Ref)",
        "bankAccount": "string",
        "businessRegistration": "string (Storage URL / Ref)",
        "driverLicense": "string (Storage URL / Ref)",
        "roadworthyCert": "string",
        "insurancePolicy": "string (Storage URL / Ref)"
      },
      "phone": "string",
      "trustScore": "number (0-100 score rating)",
      "createdAt": "timestamp",
      "updatedAt": "timestamp"
    }
  }
}`;

  const projectsSchema = `{
  "projects": {
    "collection_type": "Root Collection",
    "description": "Represents parent cargo assignments or freight contracts mapped from SADC posts.",
    "document_structure": {
      "projectId": "string (UUID Primary Key)",
      "shipperId": "string (foreign reference to users.userId)",
      "title": "string (e.g. Kalahari Manganese Dispatch)",
      "description": "string",
      "startDate": "timestamp",
      "endDate": "timestamp",
      "budgetLimit": "number",
      "currentCarrierId": "string (optional user reference)",
      "status": "string ('active' | 'suspended' | 'closed')",
      "createdAt": "timestamp"
    }
  }
}`;

  const tasksSchema = `{
  "tasks": {
    "collection_type": "Sub-Collection / Root Linkage",
    "description": "Individual logistics phases, milestones or delivery manifest checkpoints of a project.",
    "document_structure": {
      "taskId": "string (UUID Primary Key)",
      "projectId": "string (parent project reference)",
      "cargoType": "string",
      "weightTons": "number",
      "vehicleType": "string",
      "pickupLocation": "string",
      "deliveryLocation": "string",
      "isAgreedEscrow": "boolean",
      "payoutAmount": "number (BWP Bolds)",
      "status": "string ('pending_bids' | 'escrow_secured' | 'in_transit' | 'completed')",
      "assignedTo": "string (driver user reference)",
      "assignedAt": "timestamp",
      "updatedAt": "timestamp"
    }
  }
}`;

  const compositeIndexes = `// Index definitions for Firestore Query optimizations
[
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
]`;

  const storageRules = `rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    // KYC and POD Storage security rules
    match /users/{userId}/kyc/{allPaths=**} {
      // Users can modify only their own verification documents
      allow read, write: if request.auth != null && request.auth.uid == userId;
      // Compliance check agents can audit the KYC inputs
      allow read: if request.auth != null && request.auth.token.role == "admin";
    }
    
    match /projects/{projectId}/proofs/{fileName} {
      // Any authenticated party assigned to the transit can read POD records
      allow read: if request.auth != null;
      // Only the assigned driver can upload the delivery image proofs
      allow write: if request.auth != null && 
        resource.data.assignedDriverId == request.auth.uid;
    }
  }
}`;

  const sdkUploadSnippet = `import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';

const storage = getStorage();

/**
 * Handle ex-ante secure cargo PoD verification upload
 */
export async function uploadProofOfDelivery(projectId: string, file: File) {
  const fileRef = ref(storage, \`projects/\${projectId}/proofs/\${file.name}\`);
  
  const metadata = {
    contentType: file.type,
    customMetadata: {
      'uploadedBy': 'carrier-driver',
      'projectReference': projectId,
      'validatedAt': new Date().toISOString()
    }
  };

  // 1. Upload file binary
  const snapshot = await uploadBytes(fileRef, file, metadata);
  console.log('PoD Document binary saved successfully!');

  // 2. Query download reference URL
  const downloadUrl = await getDownloadURL(snapshot.ref);
  return downloadUrl;
}`;

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Database className="w-5 h-5 text-blue-600" />
          <h2 className="text-xl font-extrabold tracking-tight text-gray-900">Firestore & Cloud Storage Architecture Spec</h2>
        </div>
        <p className="text-xs text-gray-500">
          Comprehensive physical data dictionaries, compound indexes, secure authentication rules, and modular web-SDK integration directives.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* DATABASE STRUCTURE DIAGRAM */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border rounded-2xl p-5 sm:p-6 shadow-xs space-y-5">
            <h3 className="text-sm font-bold text-gray-800 flex items-center gap-1.5 uppercase tracking-wide font-mono">
              <FolderKanban className="w-4.5 h-4.5 text-blue-600" />
              <span>Entity Relationship Model</span>
            </h3>

            {/* Grid schema layouts */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              
              {/* Users Box */}
              <div className="border border-gray-150 p-4 rounded-xl bg-gray-50/50 space-y-2.5">
                <span className="font-bold text-blue-700 font-mono text-[10px] uppercase block tracking-wider">Collect: users</span>
                <p className="text-gray-500 text-[10px] leading-snug">Stores certified platform profiles with Trust Indicators and SADC cross-border licenses.</p>
                <div className="border-t border-gray-150/70 pt-2 space-y-1 font-mono text-[10px] text-gray-600">
                  <div className="flex justify-between"><strong>userId</strong> <span>String (PK)</span></div>
                  <div className="flex justify-between"><strong>email</strong> <span>String</span></div>
                  <div className="flex justify-between"><strong>role</strong> <span>String</span></div>
                  <div className="flex justify-between"><strong>trustScore</strong> <span>Number</span></div>
                </div>
              </div>

              {/* Projects Box */}
              <div className="border border-gray-150 p-4 rounded-xl bg-gray-50/50 space-y-2.5">
                <span className="font-bold text-indigo-700 font-mono text-[10px] uppercase block tracking-wider">Collect: projects</span>
                <p className="text-gray-500 text-[10px] leading-snug">Represents umbrella contracts comprising SADC shipping postings.</p>
                <div className="border-t border-gray-150/70 pt-2 space-y-1 font-mono text-[10px] text-gray-600">
                  <div className="flex justify-between"><strong>projectId</strong> <span>String (PK)</span></div>
                  <div className="flex justify-between"><strong>shipperId</strong> <span>String (FK)</span></div>
                  <div className="flex justify-between"><strong>budgetLimit</strong> <span>Number</span></div>
                  <div className="flex justify-between"><strong>status</strong> <span>String</span></div>
                </div>
              </div>

              {/* Tasks Box */}
              <div className="border border-gray-150 p-4 rounded-xl bg-gray-50/50 space-y-2.5">
                <span className="font-bold text-emerald-700 font-mono text-[10px] uppercase block tracking-wider">Collect: tasks</span>
                <p className="text-gray-500 text-[10px] leading-snug">Checkpoint manifest tracks individual delivery components including ex-ante pricing parameters.</p>
                <div className="border-t border-gray-150/70 pt-2 space-y-1 font-mono text-[10px] text-gray-600">
                  <div className="flex justify-between"><strong>taskId</strong> <span>String (PK)</span></div>
                  <div className="flex justify-between"><strong>projectId</strong> <span>String (FK)</span></div>
                  <div className="flex justify-between"><strong>payoutAmount</strong> <span>Number</span></div>
                  <div className="flex justify-between"><strong>status</strong> <span>String</span></div>
                </div>
              </div>

            </div>

            {/* Code schematics with interactive tabs */}
            <div className="space-y-4">
              <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest block font-bold">Physical Document Schemas</span>
              
              <div className="space-y-3 font-mono text-xs text-left">
                {[
                  { name: 'users collection schema', val: usersSchema, id: 'users_s' },
                  { name: 'projects collection schema', val: projectsSchema, id: 'projects_s' },
                  { name: 'tasks collection schema', val: tasksSchema, id: 'tasks_s' }
                ].map((sc) => (
                  <div key={sc.id} className="bg-slate-900 rounded-xl overflow-hidden shadow-sm border border-slate-800">
                    <div className="bg-slate-950 px-4 py-2 flex justify-between items-center text-[10px] text-slate-400">
                      <span>{sc.name.toUpperCase()}</span>
                      <button
                        onClick={() => triggerCopy(sc.id, sc.val)}
                        className="hover:text-white transition-all flex items-center gap-1 cursor-pointer outline-none"
                      >
                        {copiedId === sc.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedId === sc.id ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                    <pre className="p-4 overflow-x-auto text-[11px] text-blue-350 bg-slate-900 scrollbar-thin">
                      <code>{sc.val}</code>
                    </pre>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>

        {/* FIREBASE STORAGE & INDEX CONFIG */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* Compound Index rules */}
          <div className="bg-white border rounded-2xl p-5 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-gray-800 flex items-center gap-1.5 uppercase tracking-wide font-mono">
              <Settings className="w-4.5 h-4.5 text-blue-600" />
              <span>Performance Indexes</span>
            </h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Composite single & query group indexes specified to prevent pipeline bottlenecks:
            </p>

            <div className="bg-slate-950 rounded-xl overflow-hidden border border-slate-850">
              <div className="bg-slate-900 px-3.5 py-1.5 flex justify-between items-center text-[9px] text-slate-400 font-mono">
                <span>composite-indexes.json</span>
                <button
                  onClick={() => triggerCopy('comp_idx', compositeIndexes)}
                  className="hover:text-white flex items-center gap-1"
                >
                  {copiedId === 'comp_idx' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>Copy</span>
                </button>
              </div>
              <pre className="p-3 text-[10px] text-indigo-300 font-mono overflow-auto max-h-40 leading-tight">
                <code>{compositeIndexes}</code>
              </pre>
            </div>
          </div>

          {/* Secure Rules */}
          <div className="bg-white border rounded-2xl p-5 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-gray-800 flex items-center gap-1.5 uppercase tracking-wide font-mono">
              <ShieldCheck className="w-4.5 h-4.5 text-blue-600" />
              <span>Storage Security Rules</span>
            </h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Provides client-side isolation preventing drivers or shippers from messing with each other’s verification documents.
            </p>

            <div className="bg-slate-950 rounded-xl overflow-hidden border border-slate-850">
              <div className="bg-slate-950/40 px-3.5 py-1.5 flex justify-between items-center text-[9px] text-slate-400 font-mono">
                <span>storage.rules</span>
                <button
                  onClick={() => triggerCopy('stor_rules', storageRules)}
                  className="hover:text-white flex items-center gap-1"
                >
                  {copiedId === 'stor_rules' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>Copy</span>
                </button>
              </div>
              <pre className="p-3 text-[11px] text-amber-300 font-mono overflow-auto max-h-52 leading-snug">
                <code>{storageRules}</code>
              </pre>
            </div>
          </div>

          {/* SDK File uploads */}
          <div className="bg-white border rounded-2xl p-5 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-gray-800 flex items-center gap-1.5 uppercase tracking-wide font-mono">
              <HardDrive className="w-4.5 h-4.5 text-blue-600" />
              <span>Client-side Storage SDK</span>
            </h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Modular JavaScript function designed for seamless integration inside client dashboards.
            </p>

            <div className="bg-slate-950 rounded-xl overflow-hidden border border-slate-850">
              <div className="bg-slate-950/40 px-3.5 py-1.5 flex justify-between items-center text-[9px] text-slate-400 font-mono">
                <span>storageService.ts</span>
                <button
                  onClick={() => triggerCopy('stor_sdk', sdkUploadSnippet)}
                  className="hover:text-white flex items-center gap-1"
                >
                  {copiedId === 'stor_sdk' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>Copy</span>
                </button>
              </div>
              <pre className="p-3 text-[10px] text-emerald-300 font-mono overflow-auto max-h-56 leading-snug scrollbar-thin">
                <code>{sdkUploadSnippet}</code>
              </pre>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
