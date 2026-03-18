import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import { jwtDecode } from 'jwt-decode';

interface SocialUser {
  socialProvider: 'google' | 'facebook';
  socialId: string;
  name: string;
  email?: string;
  avatarUrl?: string;
  displayName?: string;
}

export default function AuthCallback() {
  const { t } = useTranslation();
  const { setProfile, createProfile } = useAuth();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');
    const provider = urlParams.get('provider');

    if (!token || !provider) {
      setError('Missing authentication data');
      setTimeout(() => {
        window.location.href = '/';
      }, 3000);
      return;
    }

    try {
      // Decode token locally (in production, verify with server endpoint)
      const decoded = jwtDecode<SocialUser>(token);

      if (!decoded) {
        setError('Invalid token');
        setTimeout(() => {
          window.location.href = '/';
        }, 3000);
        return;
      }

      // Create or update profile with social data
      const profile = createProfile(
        decoded.displayName || decoded.name,
        {
          type: 'human',
          character: 'person',
          gender: 'other',
          primaryColor: '#4a90d9',
          skinTone: '',
        },
        'he' // Default language, can be changed later
      );

      // Update with social data
      setProfile({
        ...profile,
        socialProvider: decoded.socialProvider,
        socialId: decoded.socialId,
        avatarUrl: decoded.avatarUrl,
        displayName: decoded.displayName || decoded.name,
      });

      // Clear URL params and redirect
      window.history.replaceState({}, '', '/');
      // Force reload to trigger onboarding check
      window.location.reload();
    } catch (err) {
      console.error('Auth callback error:', err);
      setError('Authentication failed');
      setTimeout(() => {
        window.location.href = '/';
      }, 3000);
    }
  }, [setProfile, createProfile]);

  return (
    <div className="min-h-screen bg-dark-900 flex items-center justify-center">
      <div className="text-center">
        {error ? (
          <>
            <div className="text-5xl mb-4">❌</div>
            <p className="text-gray-400">{error}</p>
            <p className="text-sm text-gray-500 mt-2">{t('auth.redirecting')}</p>
          </>
        ) : (
          <>
            <div className="text-5xl mb-4 animate-spin">⏳</div>
            <p className="text-gray-400">{t('auth.processing')}</p>
          </>
        )}
      </div>
    </div>
  );
}
