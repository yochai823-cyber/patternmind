import React, { useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { GameProvider, useGame } from './contexts/GameContext';
import Onboarding from './pages/Onboarding';
import Lobby from './pages/Lobby';
import Game from './pages/Game';
import Profile from './pages/Profile';
import AuthCallback from './pages/AuthCallback';
import ErrorToast from './components/ErrorToast';
import { setLanguage } from './i18n/index';

function AppRouter() {
  const { isOnboarded, profile } = useAuth();
  const { screen } = useGame();

  useEffect(() => {
    if (profile?.language) {
      setLanguage(profile.language);
    }
  }, [profile?.language]);

  // Check if we're on auth callback page
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('token') && window.location.pathname === '/auth/callback') {
      // AuthCallback component will handle this
      return;
    }
  }, []);

  // Show auth callback if token in URL
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get('token')) {
    return <AuthCallback />;
  }

  if (!isOnboarded) return <Onboarding />;

  return (
    <div className="min-h-screen bg-dark-900 text-white">
      {screen === 'lobby' && <Lobby />}
      {screen === 'game' && <Game />}
      {screen === 'profile' && <Profile />}
      <ErrorToast />
    </div>
  );
}

function AppWithProviders() {
  return (
    <AuthProvider>
      <GameProvider>
        <AppRouter />
      </GameProvider>
    </AuthProvider>
  );
}

export default AppWithProviders;
