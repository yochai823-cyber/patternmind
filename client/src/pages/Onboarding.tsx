import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { AvatarDisplay, AvatarGallery, AVAILABLE_AVATARS } from '../components/Avatar';
import { SocialLoginButton } from '../components/SocialLoginButton';
import { AvatarConfig, Language } from '../types';
import { setLanguage } from '../i18n/index';

const DEFAULT_AVATAR: AvatarConfig = {
  type: 'human',
  character: 'person',
  gender: 'other',
  primaryColor: '#4a90d9',
  skinTone: '',
};

type Step = 'language' | 'name' | 'avatar';

export default function Onboarding() {
  const { t, i18n } = useTranslation();
  const { createProfile, updateProfile } = useAuth();
  const [step, setStep] = useState<Step>('language');
  const [lang, setLang] = useState<Language>('en');
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState<AvatarConfig>(DEFAULT_AVATAR);
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(undefined);
  const [nameError, setNameError] = useState('');

  const handleLanguageSelect = (l: Language) => {
    setLang(l);
    setLanguage(l);
    setStep('name');
  };

  const handleNameSubmit = () => {
    const trimmed = name.trim();
    if (!trimmed) { setNameError(t('onboarding.nameRequired')); return; }
    if (trimmed.length > 20) { setNameError(t('onboarding.nameTooLong')); return; }
    setNameError('');
    setStep('avatar');
  };

  const handleFinish = () => {
    const profile = createProfile(name.trim(), avatar, lang);
    if (avatarUrl) {
      updateProfile({ id: profile.id, avatarUrl } as any);
    }
  };

  const dir = lang === 'he' ? 'rtl' : 'ltr';
  const steps: Step[] = ['language', 'name', 'avatar'];

  return (
    <div
      className="min-h-screen bg-dark-900 flex items-center justify-center p-4"
      dir={dir}
      style={{ fontFamily: lang === 'he' ? "'Heebo', sans-serif" : "'Inter', sans-serif" }}
    >
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-32 w-96 h-96 bg-primary-600/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-accent-purple/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-md md:max-w-5xl">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-primary-600/20 rounded-3xl mb-4 border border-primary-500/30">
            <span className="text-4xl">🧠</span>
          </div>
          <h1 className="text-4xl font-bold text-gradient">{t('onboarding.welcome')}</h1>
          <p className="text-gray-400 mt-2">{t('onboarding.tagline')}</p>
        </div>

        {/* Step: Language */}
        {step === 'language' && (
          <div className="card animate-fade-in">
            <h2 className="text-xl font-semibold text-center mb-6">{t('onboarding.chooseLanguage')}</h2>
            
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => handleLanguageSelect('en')}
                className="flex flex-col items-center gap-3 p-6 bg-dark-700 hover:bg-dark-600 border-2 border-dark-500 hover:border-primary-500 rounded-2xl transition-all group"
              >
                <span className="text-4xl">🇺🇸</span>
                <span className="font-semibold text-lg group-hover:text-primary-400">English</span>
                <span className="text-xs text-gray-500">LTR</span>
              </button>
              <button
                onClick={() => handleLanguageSelect('he')}
                className="flex flex-col items-center gap-3 p-6 bg-dark-700 hover:bg-dark-600 border-2 border-dark-500 hover:border-primary-500 rounded-2xl transition-all group"
              >
                <span className="text-4xl">🇮🇱</span>
                <span className="font-semibold text-lg group-hover:text-primary-400">עברית</span>
                <span className="text-xs text-gray-500">RTL</span>
              </button>
            </div>
          </div>
        )}

        {/* Step: Name */}
        {step === 'name' && (
          <div className="card animate-slide-in">
            <button
              onClick={() => setStep('language')}
              className={`text-gray-500 hover:text-gray-300 text-sm mb-4 flex items-center gap-1 ${i18n.language === 'he' ? '[&>span]:rotate-180' : ''}`}
            >
              <span className="inline-block">{t('onboarding.back')}</span>
            </button>
            <h2 className="text-xl font-semibold mb-2">{t('onboarding.enterName')}</h2>
            <p className="text-gray-400 text-sm mb-6">{t('onboarding.nameSubtitle')}</p>
            
            {/* Social Login Options */}
            <div className="space-y-3 mb-6">
              <SocialLoginButton
                provider="google"
                onClick={() => {
                  window.location.href = `${import.meta.env.VITE_SERVER_URL || 'http://localhost:3001'}/auth/google`;
                }}
              />
              <SocialLoginButton
                provider="facebook"
                onClick={() => {
                  window.location.href = `${import.meta.env.VITE_SERVER_URL || 'http://localhost:3001'}/auth/facebook`;
                }}
              />
            </div>

            <div className="flex items-center gap-3 my-4">
              <div className="flex-1 h-px bg-dark-600" />
              <span className="text-sm text-gray-500">{t('auth.or')}</span>
              <div className="flex-1 h-px bg-dark-600" />
            </div>
            <input
              type="text"
              value={name}
              onChange={e => { setName(e.target.value); setNameError(''); }}
              onKeyDown={e => e.key === 'Enter' && handleNameSubmit()}
              placeholder={t('onboarding.namePlaceholder')}
              className="input-field text-lg mb-2"
              maxLength={20}
              autoFocus
              dir={dir}
            />
            {nameError && <p className="text-accent-rose text-sm mb-3">{nameError}</p>}
            <div className="flex justify-end gap-2 mt-4">
              <button onClick={handleNameSubmit} className="btn-primary">
                {t('onboarding.continue')}
              </button>
            </div>
          </div>
        )}

        {/* Step: Avatar */}
        {step === 'avatar' && (
          <div className="card animate-slide-in md:h-[80vh] md:flex md:flex-col">
            <button
              onClick={() => setStep('name')}
              className={`text-gray-500 hover:text-gray-300 text-sm mb-4 flex items-center gap-1 ${i18n.language === 'he' ? '[&>span]:rotate-180' : ''}`}
            >
              <span className="inline-block">{t('onboarding.back')}</span>
            </button>
            <h2 className="text-xl font-semibold mb-4">{t('onboarding.createAvatar')}</h2>

            <div className="flex flex-col items-center gap-4 mb-4">
              <AvatarDisplay
                config={avatar}
                size={96}
                avatarUrl={avatarUrl}
                showOnline
                isOnline
              />
              <div className="flex w-full gap-3">
                <button
                  type="button"
                  onClick={() => {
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
                    if (!avatarUrl) {
                      setAvatarUrl(AVAILABLE_AVATARS[0]);
                    }
                  }}
                  className="btn-primary flex-1"
                >
                  {lang === 'he' ? 'בחר מהגלריה' : 'Choose from gallery'}
                </button>
              </div>
            </div>

            <AvatarGallery
              selectedUrl={avatarUrl}
              onChange={(url) => setAvatarUrl(url)}
              lang={lang}
            />
            <div className="flex justify-between gap-3 mt-6">
              <button onClick={handleFinish} className="btn-secondary flex-1">
                {t('onboarding.skipAvatar')}
              </button>
              <button onClick={handleFinish} className="btn-primary flex-1">
                {t('onboarding.letsPlay')} 🎮
              </button>
            </div>
          </div>
        )}

        {/* Step indicators */}
        <div className="flex justify-center gap-2 mt-6">
          {steps.map(s => (
            <div
              key={s}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                step === s ? 'w-8 bg-primary-500' : 'w-2 bg-dark-600'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
