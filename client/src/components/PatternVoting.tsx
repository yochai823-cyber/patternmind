import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Pattern, Vote } from '../types';

interface PatternVotingProps {
  patterns: Pattern[];
  votes: Vote[];
  myId: string;
  guesserId: string;
  onVote: (patternId: string) => void;
  onSubmitCustom: (text: string, description: string) => void;
  timerEnd?: number;
}

export default function PatternVoting({
  patterns, votes, myId, guesserId, onVote, onSubmitCustom, timerEnd
}: PatternVotingProps) {
  const { t } = useTranslation();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showCustom, setShowCustom] = useState(false);
  const [customText, setCustomText] = useState('');
  const [customDesc, setCustomDesc] = useState('');
  const [timeLeft, setTimeLeft] = useState<number>(30);
  const isGuesser = myId === guesserId;

  useEffect(() => {
    if (!timerEnd) return;
    const interval = setInterval(() => {
      const left = Math.max(0, Math.ceil((timerEnd - Date.now()) / 1000));
      setTimeLeft(left);
      if (left === 0) clearInterval(interval);
    }, 250);
    return () => clearInterval(interval);
  }, [timerEnd]);

  const myVote = votes.find(v => v.playerId === myId);

  // Vote count per pattern
  const voteCounts = patterns.reduce<Record<string, number>>((acc, p) => {
    acc[p.id] = votes.filter(v => v.patternId === p.id).length;
    return acc;
  }, {});
  const maxVotes = Math.max(...Object.values(voteCounts), 0);

  const handleVote = (id: string) => {
    if (isGuesser) return;
    setSelectedId(id);
    onVote(id);
  };

  const handleCustomSubmit = () => {
    if (!customText.trim()) return;
    onSubmitCustom(customText.trim(), customDesc.trim() || customText.trim());
    setShowCustom(false);
    setCustomText('');
    setCustomDesc('');
  };

  if (isGuesser) {
    return (
      <div className="bg-white/30 backdrop-blur-xl border border-white/80 rounded-2xl text-center py-10">
        <div className="text-5xl mb-4 animate-pulse">🎯</div>
        <h2 className="text-xl font-bold text-gray-900">{t('game.youAreGuesser')}</h2>
        <p className="text-gray-700 mt-2">{t('game.guessInstruction')}</p>
        <div className="mt-4 text-sm text-gray-600">
          {t('game.votingTimeLeft', { sec: timeLeft })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-gray-900">{t('game.votingPhase')}</h2>
        <div className={`text-sm font-mono px-3 py-1 rounded-lg ${timeLeft < 10 ? 'bg-red-100/60 text-red-700 border border-red-200/60' : 'bg-white/50 text-gray-700 border border-white/60'}`}>
          ⏱ {timeLeft}s
        </div>
      </div>

      {myVote && (
        <div className="bg-green-100/60 border border-green-200/60 rounded-xl px-4 py-2 text-sm text-green-800">
          ✓ {t('game.yourVote', { pattern: patterns.find(p => p.id === myVote.patternId)?.text || '' })}
        </div>
      )}

      <div className="space-y-2">
        {patterns.map(pattern => {
          const count = voteCounts[pattern.id] || 0;
          const pct = maxVotes > 0 ? (count / maxVotes) * 100 : 0;
          const isSelected = myVote?.patternId === pattern.id;
          const isLeading = count === maxVotes && count > 0;

          return (
            <button
              key={pattern.id}
              onClick={() => handleVote(pattern.id)}
              className={`w-full text-left p-3 rounded-xl border transition-all ${
                isSelected
                  ? 'border-primary-500 bg-primary-100/50 text-gray-900'
                  : isLeading
                    ? 'border-yellow-300/60 bg-yellow-50/60 hover:bg-yellow-100/70 text-gray-900'
                    : 'border-white/60 bg-white/40 hover:border-white/80 hover:bg-white/60 text-gray-900'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm">{pattern.text}</div>
                  {pattern.description !== pattern.text && (
                    <div className="text-xs text-gray-600 mt-0.5">{pattern.description}</div>
                  )}
                  {pattern.examples && pattern.examples.length > 0 && (
                    <div className="text-xs text-gray-700 mt-1 italic">{pattern.examples[0]}</div>
                  )}
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  {isLeading && count > 0 && <span className="text-yellow-600">👑</span>}
                  {isSelected && <span className="text-primary-600">✓</span>}
                  <span className="text-xs text-gray-700">{count > 0 ? `${count}` : ''}</span>
                </div>
              </div>
              {/* Vote bar */}
              {count > 0 && (
                <div className="mt-2 h-1 bg-white/60 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-primary-600 to-accent-purple transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Custom pattern */}
      {!showCustom ? (
        <button
          onClick={() => setShowCustom(true)}
          className="w-full py-2 border border-dashed border-white/60 rounded-xl text-sm text-gray-700 hover:text-gray-900 hover:border-white/80 transition-all bg-white/30"
        >
          + {t('game.submitCustom')}
        </button>
      ) : (
        <div className="bg-white/30 backdrop-blur-xl border border-cyan-300/50 rounded-2xl p-4">
          <h3 className="text-sm font-semibold mb-2 text-cyan-700">{t('game.submitCustom')}</h3>
          <input
            type="text"
            value={customText}
            onChange={e => setCustomText(e.target.value)}
            placeholder={t('game.customPlaceholder')}
            className="bg-white/50 border-white/60 text-gray-900 placeholder-gray-600 rounded-xl px-4 py-2 w-full text-sm mb-2 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
            maxLength={200}
          />
          <input
            type="text"
            value={customDesc}
            onChange={e => setCustomDesc(e.target.value)}
            placeholder="Description (optional)"
            className="bg-white/50 border-white/60 text-gray-900 placeholder-gray-600 rounded-xl px-4 py-2 w-full text-sm mb-3 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
            maxLength={300}
          />
          <div className="flex gap-2">
            <button onClick={() => setShowCustom(false)} className="bg-white/50 text-gray-700 hover:bg-white/70 border border-white/60 font-medium px-4 py-2 rounded-lg text-sm transition-all">{t('game.cancel')}</button>
            <button onClick={handleCustomSubmit} className="bg-primary-600 text-white hover:bg-primary-700 font-semibold px-5 py-2 rounded-xl text-sm transition-all">{t('game.submitVote')}</button>
          </div>
        </div>
      )}

      <div className="text-xs text-gray-700 text-center">
        {votes.length} / {votes.length + 1} voted
      </div>
    </div>
  );
}
