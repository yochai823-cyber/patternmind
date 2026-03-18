import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { RoomState } from '../../../types';
import { AvatarDisplay } from '../../../components/Avatar';

interface GameOverProps {
  roomState: RoomState;
  myId: string;
  onLeave: () => void;
}

export function GameOver({ roomState, myId, onLeave }: GameOverProps) {
  const { t } = useTranslation();
  const winner = roomState.players.find(p => p.id === roomState.winner);
  const isWinner = roomState.winner === myId;
  const sorted = [...roomState.players].sort((a, b) => b.score - a.score);

  // אחרי כמה שניות חוזרים אוטומטית ללובי
  useEffect(() => {
    const timer = setTimeout(() => {
      onLeave();
    }, 7000);
    return () => clearTimeout(timer);
  }, [onLeave]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden" style={{
      backgroundImage: `url(${typeof window !== 'undefined' && window.innerWidth < 768 ? '/assets/space_m.png' : '/assets/space.png'})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundColor: '#020617',
    }}>
      {/* שכבת רקע לבנה שקופה מעל העולם */}
      <div className="absolute inset-0 bg-white/30 pointer-events-none" />
      <div className="max-w-lg w-full space-y-6 relative z-10">
        <div className="text-center">
          <div className="text-7xl mb-4 animate-bounce">{isWinner ? '🏆' : '🎮'}</div>
          <h1 className="text-3xl font-bold text-gray-900">{t('game.gameOver')}</h1>
          {winner && (
            <p className="text-xl mt-2 text-yellow-600 font-semibold">
              {t('game.winner', { name: winner.name })}
            </p>
          )}
        </div>

        <div className="bg-white/30 backdrop-blur-xl border border-white/80 rounded-2xl p-6 shadow-2xl">
          <h2 className="font-semibold mb-4 text-gray-900">{t('game.finalScores')}</h2>
          <div className="space-y-2">
            {sorted.map((player, idx) => (
              <div key={player.id} className={`flex items-center gap-3 p-3 rounded-xl ${player.id === roomState.winner ? 'bg-yellow-100/60 border border-yellow-300/60' : 'bg-white/40 border border-white/60'}`}>
                <span className="text-lg">{idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`}</span>
                <AvatarDisplay config={player.avatar} size={32} avatarUrl={player.avatarUrl} mode="lobby" />
                <span className="flex-1 font-medium text-gray-900">{player.name}{player.id === myId ? ` ${t('game.isYou')}` : ''}</span>
                <span className="font-bold text-yellow-600">{player.score}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2 items-center text-sm text-gray-700">
          <div className="flex gap-3 w-full">
            <button onClick={onLeave} className="btn-secondary flex-1">{t('game.backToLobby')}</button>
            <button onClick={onLeave} className="btn-primary flex-1">{t('game.playAgain')} 🎮</button>
          </div>
          <p>{t('game.autoBackToLobby', 'חוזרים אוטומטית ללובי בעוד כמה שניות...')}</p>
        </div>
      </div>
    </div>
  );
}
