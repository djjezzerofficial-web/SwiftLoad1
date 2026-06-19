import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import AuthScreen from './components/AuthScreen';
import PlatformWorkspace from './components/PlatformWorkspace';
import { auth, logoutUser } from './firebase';
import { dbService } from './services/dbService';
import { UserProfile } from './types';

export default function App() {
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isBootstrapping, setIsBootstrapping] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async currentUser => {
      setAuthUser(currentUser);

      if (!currentUser) {
        setUserProfile(null);
        setIsBootstrapping(false);
        return;
      }

      try {
        const profile = await dbService.getProfile(currentUser.uid);
        if (profile) {
          setUserProfile(profile);
        } else {
          const fallbackProfile: UserProfile = {
            userId: currentUser.uid,
            fullName: currentUser.displayName || currentUser.email?.split('@')[0] || 'SwiftLoad User',
            email: currentUser.email || '',
            role: 'individual_shipper',
            kycStatus: currentUser.emailVerified ? 'verified' : 'pending',
            kycDocuments: {},
            phone: currentUser.phoneNumber || '',
            trustScore: 70,
            createdAt: new Date().toISOString(),
          };
          await dbService.createOrUpdateProfile(fallbackProfile);
          setUserProfile(fallbackProfile);
        }
      } finally {
        setIsBootstrapping(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const handleAuthSuccess = (profile: UserProfile) => {
    setUserProfile(profile);
  };

  const handleSignOut = async () => {
    await logoutUser();
    setAuthUser(null);
    setUserProfile(null);
  };

  if (isBootstrapping) {
    return (
      <div className="min-h-screen bg-[#050505] text-white flex items-center justify-center">
        <div className="rounded-3xl border border-zinc-900 bg-zinc-950 px-6 py-5 text-sm text-zinc-400 shadow-2xl">
          Syncing secure session...
        </div>
      </div>
    );
  }

  if (!authUser || !userProfile) {
    return <AuthScreen onAuthSuccess={handleAuthSuccess} />;
  }

  return (
    <PlatformWorkspace
      userProfile={userProfile}
      onProfileChange={setUserProfile}
      onSignOut={handleSignOut}
    />
  );
}
