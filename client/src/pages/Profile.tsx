import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { useGame } from '../contexts/GameContext';
import { AvatarDisplay, AvatarGallery, AVAILABLE_AVATARS } from '../components/Avatar';
import { AvatarConfig, Language } from '../types';
import { setLanguage } from '../i18n/index';
import { getSocket } from '../socket';

export default function Profile() {
  const { t, i18n } = useTranslation();
  const { profile, updateProfile } = useAuth();
  const { setScreen } = useGame();
  const [editAvatar, setEditAvatar] = useState(false);
  const [avatar, setAvatar] = useState<AvatarConfig>(profile?.avatar || {
    type: 'human', character: 'person', gender: 'other', primaryColor: '#4a90d9', skinTone: '',
  });
  const [name, setName] = useState(profile?.name || '');
  const [saved, setSaved] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(profile?.avatarUrl);

  if (!profile) return null;

  const dir = i18n.language === 'he' ? 'rtl' : 'ltr';
  const winRate = profile.totalMatches > 0
    ? Math.round((profile.totalWins / profile.totalMatches) * 100)
    : 0;

  const handleSave = () => {
    // אם לא נבחר אווטאר חדש – נשאיר את מה שהיה
    const updates: Partial<typeof profile> = {
      name: name.trim() || profile.name,
      avatar,
      ...(avatarUrl ? { avatarUrl } : {}),
    };
    updateProfile(updates);
    const socket = getSocket();
    socket.emit('update_profile', { playerId: profile.id, profile: updates });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleLanguage = (lang: Language) => {
    setLanguage(lang);
    updateProfile({ language: lang });
  };

  const badges = [
    { id: 'first_win', label: t('profile.badge_first_win'), icon: '🥇', earned: profile.totalWins >= 1 },
    { id: 'detective', label: t('profile.badge_detective'), icon: '🔍', earned: profile.totalMatches >= 10 },
    { id: 'survivor', label: t('profile.badge_survivor'), icon: '🛡️', earned: profile.totalMatches >= 50 },
    { id: 'veteran', label: t('profile.badge_veteran'), icon: '⭐', earned: profile.totalWins >= 10 },
  ];

  return (
    <div className="min-h-screen bg-dark-900" dir={dir}>
      {/* Header */}
      <header className="bg-dark-800/80 backdrop-blur-sm border-b border-dark-600 px-4 py-3 flex items-center gap-3">
        <button onClick={() => setScreen('lobby')} className={`text-gray-500 hover:text-gray-300 transition-colors ${i18n.language === 'he' ? '[&>span]:rotate-180' : ''}`}>
          <span className="inline-block">{t('profile.back')}</span>
        </button>
        <h1 className="text-xl font-bold">{t('profile.title')}</h1>
      </header>

      <div className="max-w-lg md:max-w-5xl mx-auto p-4 space-y-5">
        {/* Avatar section */}
        <div className="card text-center md:h-[80vh] md:flex md:flex-col">
          <div className="flex justify-center mb-4">
            <AvatarDisplay
              config={avatar}
              size={96}
              showOnline
              isOnline
              avatarUrl={avatarUrl || profile.avatarUrl}
            />
          </div>
          <button
            onClick={() => setEditAvatar(!editAvatar)}
            className="btn-secondary text-sm"
          >
            {editAvatar ? t('profile.hideEditor') : t('profile.editAvatar')}
          </button>
          {editAvatar && (
            <div className={`mt-4 space-y-4 md:flex-1 md:flex md:flex-col ${i18n.language === 'he' ? 'text-right' : 'text-left'}`}>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    // בחירה אקראית מתוך המאגר
                    const candidates = AVAILABLE_AVATARS.filter(Boolean);
                    const random = candidates[Math.floor(Math.random() * candidates.length)];
                    setAvatarUrl(random);
                  }}
                  className="btn-secondary flex-1"
                >
                  {t('onboarding.skipAvatar')} 🎲
                </button>
                <button
                  type="button"
                  onClick={() => {
                    // אם אין בחירה – נפתח פשוט את הגלריה (היא כבר פתוחה מתחת)
                    if (!avatarUrl) {
                      const first = AVAILABLE_AVATARS[0];
                      setAvatarUrl(first);
                    }
                  }}
                  className="btn-primary flex-1"
                >
                  {i18n.language === 'he' ? 'בחר מהגלריה' : 'Choose from gallery'}
                </button>
              </div>

              <AvatarGallery
                selectedUrl={avatarUrl || profile.avatarUrl}
                onChange={(url) => setAvatarUrl(url)}
                lang={i18n.language as 'en' | 'he'}
              />
            </div>
          )}
        </div>

        {/* Name */}
        <div className="card">
          <label className="text-xs text-gray-400 uppercase tracking-wider mb-2 block">{t('profile.displayName')}</label>
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            className="input-field"
            maxLength={20}
            dir={dir}
          />
        </div>

        {/* Language */}
        <div className="card">
          <label className="text-xs text-gray-400 uppercase tracking-wider mb-3 block">{t('lobby.language')}</label>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => handleLanguage('en')}
              className={`p-3 rounded-xl border-2 transition-all flex items-center gap-2 ${
                profile.language === 'en' ? 'border-primary-500 bg-primary-900/20' : 'border-dark-500 hover:border-dark-400'
              }`}
            >
              <span className="text-xl">🇺🇸</span>
              <div className={i18n.language === 'he' ? 'text-right' : 'text-left'}>
                <div className="font-semibold text-sm">English</div>
                <div className="text-xs text-gray-500">LTR</div>
              </div>
              {profile.language === 'en' && <span className="ms-auto text-primary-400">✓</span>}
            </button>
            <button
              onClick={() => handleLanguage('he')}
              className={`p-3 rounded-xl border-2 transition-all flex items-center gap-2 ${
                profile.language === 'he' ? 'border-primary-500 bg-primary-900/20' : 'border-dark-500 hover:border-dark-400'
              }`}
            >
              <span className="text-xl">🇮🇱</span>
              <div className={i18n.language === 'he' ? 'text-right' : 'text-left'}>
                <div className="font-semibold text-sm">עברית</div>
                <div className="text-xs text-gray-500">RTL</div>
              </div>
              {profile.language === 'he' && <span className="ms-auto text-primary-400">✓</span>}
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="card">
          <h3 className="font-semibold mb-3 text-sm text-gray-400 uppercase tracking-wider">{t('profile.stats')}</h3>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="bg-dark-700 rounded-xl p-3">
              <div className="text-2xl font-bold text-accent-gold">{profile.totalWins}</div>
              <div className="text-xs text-gray-400 mt-1">{t('profile.totalWins')}</div>
            </div>
            <div className="bg-dark-700 rounded-xl p-3">
              <div className="text-2xl font-bold">{profile.totalMatches}</div>
              <div className="text-xs text-gray-400 mt-1">{t('profile.totalMatches')}</div>
            </div>
            <div className="bg-dark-700 rounded-xl p-3">
              <div className="text-2xl font-bold text-accent-emerald">{winRate}%</div>
              <div className="text-xs text-gray-400 mt-1">{t('profile.winRate')}</div>
            </div>
          </div>
        </div>

        {/* Badges */}
        <div className="card">
          <h3 className="font-semibold mb-3 text-sm text-gray-400 uppercase tracking-wider">{t('profile.badges')}</h3>
          <div className="grid grid-cols-2 gap-3">
            {badges.map(badge => (
              <div
                key={badge.id}
                className={`p-3 rounded-xl border flex items-center gap-3 transition-all ${
                  badge.earned
                    ? 'border-accent-gold/30 bg-accent-gold/5'
                    : 'border-dark-500 bg-dark-700 opacity-40'
                }`}
              >
                <span className="text-2xl">{badge.icon}</span>
                <div>
                  <div className="text-sm font-medium">{badge.label}</div>
                  {badge.earned && <div className="text-xs text-accent-gold">{t('profile.earned')}</div>}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Save button */}
        <button onClick={handleSave} className="btn-primary w-full py-3">
          {saved ? `✓ ${t('profile.saved')}` : t('profile.save')}
        </button>

        {/* Danger zone */}
        <div className="card border-accent-rose/20">
          <h3 className="font-semibold text-accent-rose text-sm mb-3">{t('profile.resetTitle')}</h3>
          <p className="text-xs text-gray-500 mb-3">{t('profile.resetDesc')}</p>
          <button
            onClick={() => {
              localStorage.removeItem('patternmind_profile');
              window.location.reload();
            }}
            className="btn-danger text-sm"
          >
            {t('profile.resetBtn')}
          </button>
        </div>
      </div>
    </div>
  );
}
