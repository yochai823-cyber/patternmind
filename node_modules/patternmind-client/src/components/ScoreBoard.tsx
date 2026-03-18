import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PlayerInRoom } from '../types';
import { AvatarDisplay } from './Avatar';

interface ScoreBoardProps {
  players: PlayerInRoom[];
  myId: string;
  guesserId?: string;
}

export default function ScoreBoard({ players, myId, guesserId }: ScoreBoardProps) {
  const { t } = useTranslation();
  const prevScores = useRef<Record<string, number>>({});
  const [scoreChanges, setScoreChanges] = useState<Record<string, 'up' | 'down' | null>>({});

  // Detect score changes for animations
  useEffect(() => {
    const changes: Record<string, 'up' | 'down' | null> = {};
    for (const p of players) {
      const prev = prevScores.current[p.id];
      if (prev !== undefined && prev !== p.score) {
        changes[p.id] = p.score > prev ? 'up' : 'down';
      }
    }
    setScoreChanges(changes);
    const map: Record<string, number> = {};
    for (const p of players) map[p.id] = p.score;
    prevScores.current = map;

    if (Object.keys(changes).length > 0) {
      const t = setTimeout(() => setScoreChanges({}), 1000);
      return () => clearTimeout(t);
    }
  }, [players]);

  const sorted = [...players].sort((a, b) => b.score - a.score);
  const humanTarget = 300;

  return (
    <div className="space-y-1">
      {/* Win targets */}
      <div className="flex gap-2 text-xs mb-3">
        <span className="badge-green bg-green-100/60 text-green-800 border border-green-200/60">👤 {t('game.humanTarget')}</span>
      </div>

      {sorted.map((player, idx) => {
        const isMe = player.id === myId;
        const isGuesser = player.id === guesserId;
        const change = scoreChanges[player.id];
        const progress = Math.min(100, (player.score / humanTarget) * 100);

        return (
          <div key={player.id}>
            <div
              className={`flex items-center gap-2 p-2 rounded-xl transition-all ${
                isMe ? 'bg-primary-100/50 border border-primary-300/50' : 'bg-white/40 hover:bg-white/60 border border-white/60'
              } ${idx === 0 ? 'border border-yellow-400/60' : ''}`}
            >
              {/* Rank */}
              <span className="text-xs text-gray-700 w-4 flex-shrink-0 text-center">
                {idx === 0 ? '👑' : `#${idx + 1}`}
              </span>

              {/* Avatar */}
              <AvatarDisplay config={player.avatar} size={28} showOnline isOnline={player.isOnline} avatarUrl={player.avatarUrl} mode="lobby" />

              {/* Name + badges */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1 flex-wrap">
                  <span className={`text-sm font-medium truncate ${isMe ? 'text-primary-700' : 'text-gray-900'}`}>
                    {player.name}
                  </span>
                  {isGuesser && <span className="badge badge-purple text-xs">🎯 {t('game.waiting')}</span>}
                  {isMe && <span className="text-xs text-gray-600">{t('game.isYou')}</span>}
                  {player.isCreator && <span className="text-yellow-600 text-xs">★</span>}
                </div>
                {/* Progress bar */}
                <div className="mt-1 h-1 bg-white/60 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-primary-600 to-accent-purple rounded-full transition-all duration-500"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>

              {/* Score */}
              <div className={`text-sm font-bold flex-shrink-0 ${change === 'up' ? 'text-yellow-600 score-up' : change === 'down' ? 'text-red-600 score-down' : 'text-gray-900'}`}>
                {player.score}
              </div>

            </div>
          </div>
        );
      })}
    </div>
  );
}
