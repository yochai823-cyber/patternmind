import React from 'react';
import { useTranslation } from 'react-i18next';

type GameView = 'game' | 'scores' | 'chat';

interface MobileTabsProps {
  currentView: GameView;
  onViewChange: (view: GameView) => void;
}

export function MobileTabs({ currentView, onViewChange }: MobileTabsProps) {
  const { t } = useTranslation();

  return (
    <div className="flex lg:hidden bg-white/30 backdrop-blur-xl rounded-xl p-1 border border-white/60 gap-1">
      {(['game', 'chat', 'scores'] as GameView[]).map(view => (
        <button
          key={view}
          onClick={() => onViewChange(view)}
          className={`flex-1 py-2 text-sm font-medium rounded-lg capitalize transition-all ${
            currentView === view ? 'bg-primary-600 text-white' : 'text-gray-700 hover:text-gray-900'
          }`}
        >
          {view === 'game' ? `🎮 ${t('game.guessing')}` : view === 'chat' ? `💬 ${t('game.chat')}` : `📊 ${t('game.scores')}`}
        </button>
      ))}
    </div>
  );
}
