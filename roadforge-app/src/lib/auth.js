// ============================================================
// RoadForge — Auth Helpers
// ============================================================

import {
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
} from 'firebase/auth';
import { auth, googleProvider } from './firebase';

/**
 * Signs in with Google popup.
 * Falls back to redirect if popup is blocked or unavailable.
 * Returns the Firebase user object on success.
 */
export async function signInWithGoogle() {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error) {
    // If the popup was blocked by the browser, fall back to redirect flow
    if (
      error.code === 'auth/popup-blocked' ||
      error.code === 'auth/operation-not-supported-in-this-environment'
    ) {
      console.warn('Popup blocked — falling back to redirect sign-in');
      await signInWithRedirect(auth, googleProvider);
      return null; // page will redirect, user comes back via getRedirectResult
    }
    throw error;
  }
}

/**
 * Handles the result of a redirect sign-in (call on app init).
 */
export async function handleRedirectResult() {
  try {
    const result = await getRedirectResult(auth);
    return result?.user || null;
  } catch (error) {
    console.error('Redirect sign-in failed:', error);
    return null;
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

