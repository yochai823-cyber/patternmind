import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { PlayerProfile, AvatarConfig, Language } from '../types';

const DEFAULT_AVATAR: AvatarConfig = {
  type: 'human',
  character: 'person',
  gender: 'other',
  primaryColor: '#4a90d9',
  skinTone: '',
};

function migrateAvatar(raw: unknown): AvatarConfig {
  const a = raw as Record<string, unknown>;
  if (a && typeof a.type === 'string' && typeof a.character === 'string' && typeof a.gender === 'string') {
    return a as unknown as AvatarConfig;
  }
  // Old format had hairStyle — migrate to default
  return { ...DEFAULT_AVATAR };
}

interface AuthContextValue {
  profile: PlayerProfile | null;
  isOnboarded: boolean;
  setProfile: (profile: PlayerProfile) => void;
  updateProfile: (updates: Partial<PlayerProfile>) => void;
  createProfile: (name: string, avatar: AvatarConfig, language: Language) => PlayerProfile;
  resetOnboarding: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const STORAGE_KEY = 'patternmind_profile';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfileState] = useState<PlayerProfile | null>(null);
  const [isOnboarded, setIsOnboarded] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored) as PlayerProfile;
        parsed.avatar = migrateAvatar(parsed.avatar);
        setProfileState(parsed);
        setIsOnboarded(true);
      } catch {
        localStorage.removeItem(STORAGE_KEY);
      }
    }
  }, []);

  const setProfile = useCallback((p: PlayerProfile) => {
    setProfileState(p);
    setIsOnboarded(true);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  }, []);

  const updateProfile = useCallback((updates: Partial<PlayerProfile>) => {
    setProfileState(prev => {
      if (!prev) return prev;
      const updated = { ...prev, ...updates };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const createProfile = useCallback((name: string, avatar: AvatarConfig, language: Language): PlayerProfile => {
    const newProfile: PlayerProfile = {
      id: uuidv4(),
      name,
      avatar,
      totalWins: 0,
      totalMatches: 0,
      rating: 1000,
      language,
    };
    setProfile(newProfile);
    return newProfile;
  }, [setProfile]);

  const resetOnboarding = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setProfileState(null);
    setIsOnboarded(false);
  }, []);

  return (
    <AuthContext.Provider value={{ profile, isOnboarded, setProfile, updateProfile, createProfile, resetOnboarding }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
