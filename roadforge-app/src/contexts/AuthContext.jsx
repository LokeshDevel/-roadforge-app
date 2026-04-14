// ============================================================
// RoadForge — Auth Context
// ============================================================

import { createContext, useContext, useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { createUserDocument } from '../lib/firestore';
import { handleRedirectResult } from '../lib/auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Set user immediately so the UI doesn't flash
        setUser(firebaseUser);

        try {
          // Ensure Firestore user doc exists on every sign-in
          await createUserDocument(firebaseUser);
        } catch (error) {
          // Don't force-logout on Firestore failure — the user is
          // still legitimately authenticated via Firebase Auth
          console.error("Failed to create user document:", error);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Handle redirect sign-in results (fallback when popup was blocked)
  useEffect(() => {
    handleRedirectResult();
  }, []);

  const value = { user, loading };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === null) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
