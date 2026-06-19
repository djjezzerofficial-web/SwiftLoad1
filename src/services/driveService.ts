import { getAuth, GoogleAuthProvider, signInWithPopup, User } from 'firebase/auth';
import { auth } from '../firebase';

// Cache the access token in memory.
let cachedAccessToken: string | null = null;
let isSigningIn = false;

// Create provider specifically with Drive scopes
const getDriveProvider = () => {
  const provider = new GoogleAuthProvider();
  // Request full drive access for browsing, creating/uploading, and deleting transit attachments
  provider.addScope('https://www.googleapis.com/auth/drive');
  return provider;
};

export const driveService = {
  /**
   * Check if we already have an active Google Drive API token.
   */
  hasToken(): boolean {
    return !!cachedAccessToken;
  },

  /**
   * Get current cached access token.
   */
  getToken(): string | null {
    return cachedAccessToken;
  },

  /**
   * Explicitly set/clear the token from outer auth listeners
   */
  setToken(token: string | null) {
    cachedAccessToken = token;
  },

  /**
   * Link Google Drive by performing a popup sign-in with full drive scopes.
   */
  async authorizeDrive(): Promise<{ user: User; accessToken: string } | null> {
    if (isSigningIn) return null;
    try {
      isSigningIn = true;
      const provider = getDriveProvider();
      const result = await signInWithPopup(auth, provider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      
      if (!credential?.accessToken) {
        throw new Error('Google OAuth succeeded but no API access token was returned.');
      }

      cachedAccessToken = credential.accessToken;
      return { user: result.user, accessToken: cachedAccessToken };
    } catch (error) {
      console.error('Drive Authorization Failed:', error);
      throw error;
    } finally {
      isSigningIn = false;
    }
  },

  /**
   * List files from the authorized Google Drive
   */
  async listFiles(searchQuery?: string): Promise<any[]> {
    if (!cachedAccessToken) {
      throw new Error('No Google Drive authorization. Please link your Drive first.');
    }

    let url = 'https://www.googleapis.com/drive/v3/files?fields=files(id,name,mimeType,size,webViewLink,iconLink,modifiedTime,createdTime)&orderBy=modifiedTime desc';
    
    // Filter to exclude custom Google App files to keep user's vault focused on PDFs/images
    let q = "trashed = false";
    if (searchQuery) {
      q += ` and name contains '${searchQuery.replace(/'/g, "\\'")}'`;
    }
    url += `&q=${encodeURIComponent(q)}`;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${cachedAccessToken}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      if (response.status === 401) {
        cachedAccessToken = null; // Token expired
        throw new Error('OAuth token expired. Please re-authorize your Secure Documents Locker.');
      }
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData?.error?.message || `Drive API error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.files || [];
  },

  /**
   * Upload a transit document / photo directly into the user's Drive.
   */
  async uploadFile(name: string, fileBlob: Blob, mimeType: string): Promise<any> {
    if (!cachedAccessToken) {
      throw new Error('No Google Drive authorization.');
    }

    // Step 1: Create multipart body
    const metadata = {
      name,
      description: 'Uploaded securely via LoadMate SADC Logistics Hub Document Vault'
    };

    const form = new FormData();
    form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
    form.append('file', fileBlob);

    const url = 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,webViewLink';
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${cachedAccessToken}`
      },
      body: form
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData?.error?.message || `Upload failed: ${response.statusText}`);
    }

    return await response.json();
  },

  /**
   * Delete a selected file from Drive (Must lock with confirmation in UI!)
   */
  async deleteFile(fileId: string): Promise<boolean> {
    if (!cachedAccessToken) {
      throw new Error('No Google Drive authorization.');
    }

    const url = `https://www.googleapis.com/drive/v3/files/${fileId}`;
    const response = await fetch(url, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${cachedAccessToken}`
      }
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData?.error?.message || `Deletion failed: ${response.statusText}`);
    }

    return true;
  }
};
