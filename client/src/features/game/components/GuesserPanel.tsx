import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

interface GuesserPanelProps {
  onGuess: (guess: string) => void;
}

export function GuesserPanel({ onGuess }: GuesserPanelProps) {
  const { t } = useTranslation();
  const [guessInput, setGuessInput] = useState('');

  const handleGuess = () => {
    if (!guessInput.trim()) return;
    onGuess(guessInput.trim());
    setGuessInput('');
  };

  return (
    <div className="bg-white/30 backdrop-blur-xl border border-primary-300/50 rounded-2xl p-4">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-2xl">🎯</span>
        <div>
          <div className="font-bold text-gray-900">{t('game.youAreGuesser')}</div>
          <div className="text-sm text-gray-700">{t('game.guessInstruction')}</div>
        </div>
      </div>
      <div className="flex gap-2">
        <input
          type="text"
          value={guessInput}
          onChange={e => setGuessInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleGuess()}
          placeholder={t('game.guessPlaceholder')}
          className="bg-white/50 border-white/60 text-gray-900 placeholder-gray-600 rounded-xl px-4 py-2 flex-1 text-sm focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
        />
        <button onClick={handleGuess} disabled={!guessInput.trim()} className="bg-primary-600 text-white hover:bg-primary-700 font-semibold px-4 py-2 rounded-xl text-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed">
          {t('game.submitGuess')}
        </button>
      </div>
    </div>
  );
}
