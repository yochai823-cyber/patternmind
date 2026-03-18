import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useGame } from '../contexts/GameContext';

export default function ErrorToast() {
  const { error, clearError } = useGame();
  const { i18n } = useTranslation();

  useEffect(() => {
    if (error) {
      const timer = setTimeout(clearError, 4000);
      return () => clearTimeout(timer);
    }
  }, [error, clearError]);

  if (!error) return null;

  return (
    <div className={`fixed bottom-6 z-50 animate-bounce-in ${i18n.language === 'he' ? 'right-6' : 'left-1/2 -translate-x-1/2'}`}>
      <div className={`bg-accent-rose/10 border border-accent-rose/30 text-accent-rose px-5 py-3 rounded-xl flex items-center gap-3 shadow-xl ${i18n.language === 'he' ? 'flex-row-reverse' : ''}`}>
        <span className="text-xl">⚠️</span>
        <span className="text-sm font-medium">{error}</span>
        <button onClick={clearError} className={`text-accent-rose/60 hover:text-accent-rose ${i18n.language === 'he' ? 'mr-2' : 'ml-2'}`}>✕</button>
      </div>
    </div>
  );
}
