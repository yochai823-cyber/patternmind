import React from 'react';
import { useTranslation } from 'react-i18next';
import { RoomState, GamePhase } from '../../../types';

interface GameHeaderProps {
  roomState: RoomState;
  phase: GamePhase;
  onLeave: () => void;
}

export function GameHeader({ roomState, phase, onLeave }: GameHeaderProps) {
  const { t, i18n } = useTranslation();
  const onlineCount = roomState.players.filter(p => p.isOnline).length;
  const totalPlayers = roomState.players.length;

  return (
    <header className="bg-white/30 backdrop-blur-xl border-b border-white/60 px-4 py-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sticky top-0 z-20">
      <div className="flex items-center gap-3 flex-wrap">
        <button onClick={onLeave} className="text-gray-700 hover:text-gray-900 transition-colors">
          {i18n.language === 'he' ? (
            <span className="flex items-center gap-1">
              <span className="rotate-180 inline-block">←</span>
              <span>{t('game.leave')}</span>
            </span>
          ) : (
            t('game.leave')
          )}
        </button>
        <div className="h-4 w-px bg-white/40" />
        <span className="font-semibold text-sm text-gray-900">{t('game.round', { number: roomState.roundNumber })}</span>
        <span className={`badge text-xs ${phase === 'voting' ? 'badge-gold' : 'badge-purple'}`}>
          {phase === 'voting' ? t('game.voting') : t('game.guessing')}
        </span>
      </div>
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-600 font-semibold hidden sm:inline">{t('game.roomCode')}:</span>
          <span className="text-xs sm:text-sm text-gray-900 font-mono font-bold tracking-wider">{roomState.id}</span>
        </div>
        <div className="h-4 w-px bg-white/40" />
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-600 font-semibold hidden sm:inline">{t('game.players')}:</span>
          <span className="text-xs sm:text-sm text-gray-900 font-semibold">{totalPlayers}/{roomState.maxPlayers}</span>
        </div>
        <span className="badge bg-white/50 text-gray-700 border border-white/60 text-xs">
          {t('game.onlineCount', { count: onlineCount })}
        </span>
      </div>
    </header>
  );
}
