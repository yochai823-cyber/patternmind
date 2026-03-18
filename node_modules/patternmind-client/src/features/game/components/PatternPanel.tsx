import React from 'react';
import { useTranslation } from 'react-i18next';
import { Pattern } from '../../../types';

interface PatternPanelProps {
  pattern: Pattern;
}

export function PatternPanel({ pattern }: PatternPanelProps) {
  const { t } = useTranslation();

  return (
    <div className="bg-white/30 backdrop-blur-xl border border-green-300/50 rounded-2xl p-4">
      <div className="text-xs text-green-700 uppercase tracking-wider mb-1 font-semibold">
        {t('game.pattern')}
      </div>
      <div className="text-lg font-bold text-gray-900">{pattern.text}</div>
      {pattern.description !== pattern.text && (
        <div className="text-sm text-gray-700 mt-1">{pattern.description}</div>
      )}
      {pattern.examples && pattern.examples.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {pattern.examples.map((ex, i) => (
            <span key={i} className="text-xs bg-white/60 text-gray-700 px-2 py-0.5 rounded-lg italic border border-white/80">"{ex}"</span>
          ))}
        </div>
      )}
    </div>
  );
}
