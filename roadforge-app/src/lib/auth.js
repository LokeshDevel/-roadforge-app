// ============================================================
// RoadForge — Auth Helpers
// ============================================================

import { signInWithPopup, signOut } from 'firebase/auth';
import { auth, googleProvider } from './firebase';

/**
 * Signs in with Google popup.
 * Returns the Firebase user object on success.
 */
export async function signInWithGoogle() {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error) {
    console.error('Google sign-in failed:', error);
    throw error;
  }
}

/**
 * Signs out the current user.
 */
export async function logout() {
  try {
    await signOut(auth);
  } catch (error) {
    console.error('Sign-out failed:', error);
    throw error;
  }
}
