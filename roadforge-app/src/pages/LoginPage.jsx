// ============================================================
// RoadForge — Login Page
// ============================================================

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { signInWithGoogle } from '../lib/auth';
import { Map } from 'lucide-react';
import './LoginPage.css';

export default function LoginPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState('');

  // Redirect to dashboard once user is authenticated
  // (runs as an effect, NOT during render — prevents unmounting mid-popup)
  useEffect(() => {
    if (user) {
      navigate('/dashboard', { replace: true });
    }
  }, [user, navigate]);

  const handleGoogleSignIn = async () => {
    if (signingIn) return; // prevent double-click
    setSigningIn(true);
    setError('');

    try {
      await signInWithGoogle();
      // Navigation happens via the useEffect above once AuthContext updates
    } catch (err) {
      console.error('Login error:', err);

      // Provide user-friendly messages for common error codes
      if (err.code === 'auth/popup-closed-by-user') {
        setError('Sign-in cancelled. Please try again.');
      } else if (err.code === 'auth/popup-blocked') {
        setError('Pop-up was blocked by your browser. Please allow pop-ups for this site and try again.');
      } else if (err.code === 'auth/cancelled-popup-request') {
        // Another popup was already open — safe to ignore
      } else {
        setError('Sign-in failed. Please try again.');
      }
    } finally {
      setSigningIn(false);
    }
  };

  // Don't render the login form if user is already logged in (avoids flash)
  if (user) return null;

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <Map size={32} className="text-accent" />
          <h1>RoadForge</h1>
        </div>

        <p className="login-subtitle">Sign in to generate your personalised learning roadmap</p>

        {error && <p className="login-error">{error}</p>}

        <button
          id="google-sign-in"
          className="btn-google"
          onClick={handleGoogleSignIn}
          disabled={signingIn}
        >
          {signingIn ? (
            <span className="btn-google-loading">Signing in…</span>
          ) : (
            <>
              <svg width="20" height="20" viewBox="0 0 48 48">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
              </svg>
              Continue with Google
            </>
          )}
        </button>

        <p className="login-disclaimer">
          Free to use · No credit card required
        </p>
      </div>
    </div>
  );
}
