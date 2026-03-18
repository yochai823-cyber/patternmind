import React from 'react';
import { useTranslation } from 'react-i18next';

interface RoundResultData {
  correct: boolean;
  pattern: string;
  guesserName: string;
}

interface RoundResultOverlayProps {
  result: RoundResultData;
  countdown: number | null;
  onClose?: () => void;
}

export function RoundResultOverlay({ result, countdown, onClose }: RoundResultOverlayProps) {
  const { t } = useTranslation();

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white/30 backdrop-blur-xl border border-white/80 rounded-2xl p-6 max-w-md w-full text-center shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="text-6xl mb-4">{result.correct ? '🎉' : '😅'}</div>
        <h2 className="text-2xl font-bold mb-2 text-gray-900">
          {result.correct
            ? t('game.guesserWon', { name: result.guesserName })
            : t('game.guesserLost', { name: result.guesserName })}
        </h2>
        <p className="text-gray-700 mb-2">
          {t('game.patternWas', { pattern: result.pattern })}
        </p>
        <p className="text-sm text-gray-600">
          {result.correct ? t('game.guesserSuccessPoints') : t('game.guesserFailPoints')}
        </p>
        {countdown !== null && (
          <div className="mt-4 text-sm text-gray-600">
            {t('game.nextRound', { sec: countdown })}
          </div>
        )}
      </div>
    </div>
  );
}
