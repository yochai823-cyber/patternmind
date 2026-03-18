import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { useGame } from '../contexts/GameContext';
import Chat from '../components/Chat';
import ScoreBoard from '../components/ScoreBoard';
import PatternVoting from '../components/PatternVoting';
import { GameHeader } from '../features/game/components/GameHeader';
import { RoundResultOverlay } from '../features/game/components/RoundResultOverlay';
import { GuesserPanel } from '../features/game/components/GuesserPanel';
import { PatternPanel } from '../features/game/components/PatternPanel';
import { MobileTabs } from '../features/game/components/MobileTabs';
import { GameOver } from '../features/game/components/GameOver';
import { WaitingRoom } from '../features/lobby/components/WaitingRoom';
import { useRoundResult } from '../features/game/hooks/useRoundResult';

type GameView = 'game' | 'scores' | 'chat';

export default function Game() {
  const { t, i18n } = useTranslation();
  const { profile } = useAuth();
  const {
    roomState, messages, submitVote, submitCustomPattern,
    sendMessage, makeGuess, startGame, leaveRoom,
    lastGuessResult,
  } = useGame();

  const [view, setView] = useState<GameView>('game');
  const [worldKey] = useState(() => {
    // בחירת עולם אקראי בתחילת כניסה למשחק
    const worlds = ['space', 'jungle', 'west'] as const;
    const idx = Math.floor(Math.random() * worlds.length);
    return worlds[idx];
  });
  const worldBackground = (() => {
    const base = `/assets/${worldKey}`;
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
    return isMobile ? `${base}_m.png` : `${base}.png`;
  })();

  const dir = i18n.language === 'he' ? 'rtl' : 'ltr';

  const myId = profile?.id || '';
  const round = roomState?.currentRound;
  const players = roomState?.players || [];
  const phase = roomState?.phase;
  const isGuesser = round?.guesserId === myId;
  const isHost = roomState?.hostId === myId;

  // Use hooks for round result and accusation overlay
  const {
    showRoundResult,
    roundResultData,
    countdown,
    closeResult,
  } = useRoundResult(lastGuessResult, roomState);


  if (!roomState) {
    return (
      <div className="min-h-screen bg-dark-900 flex items-center justify-center">
        <div className="text-center">
          <div className="text-5xl mb-4 animate-spin">⏳</div>
          <p className="text-gray-400">{t('game.loading')}</p>
        </div>
      </div>
    );
  }

  // WAITING ROOM
  if (phase === 'waiting') {
    return (
      <WaitingRoom
        roomState={roomState}
        myId={myId}
        isHost={isHost}
        messages={messages}
        players={players}
        onStart={startGame}
        onLeave={leaveRoom}
        onSendMessage={(content) => sendMessage(content)}
      />
    );
  }

  // GAME OVER
  if (phase === 'game_end') {
    return (
      <GameOver
        roomState={roomState}
        myId={myId}
        onLeave={leaveRoom}
      />
    );
  }

  return (
    <div
      className="min-h-screen flex flex-col relative overflow-hidden"
      dir={dir}
      style={{
        backgroundImage: `url(${worldBackground})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundColor: '#020617',
      }}
    >
      {/* שכבת רקע לבנה שקופה מעל העולם */}
      <div className="absolute inset-0 bg-white/30 pointer-events-none" />
      {/* Game Header */}
      <div className="relative z-10">
        <GameHeader roomState={roomState} phase={phase ?? 'waiting'} onLeave={leaveRoom} />
      </div>

      {/* Main layout – בדסקטופ הסיידבר (ניקוד+צ'אט) תמיד בצד שמאל */}
      <div className="relative z-10 flex-1 flex flex-col lg:flex-row-reverse min-h-0 overflow-hidden">
        {/* Main column */}
        <div className="flex-1 flex flex-col min-h-0 overflow-y-auto p-4 space-y-4">
          {/* Main game panel עם רקע לבן שקוף (30% אטימות) וכתב כהה */}
          <div className="bg-white/30 backdrop-blur-xl border border-white/80 rounded-2xl p-4 space-y-4 shadow-2xl text-gray-900">

            {/* Voting Phase */}
            {phase === 'voting' && round && (
              <PatternVoting
                patterns={round.patterns}
                votes={round.votes}
                myId={myId}
                guesserId={round.guesserId}
                onVote={submitVote}
                onSubmitCustom={submitCustomPattern}
                timerEnd={round.timerEnd}
              />
            )}

            {/* Guessing Phase */}
            {phase === 'guessing' && round && (
              <div className="space-y-4">
                {/* Pattern info for non-guessers */}
                {!isGuesser && round.selectedPattern && (
                  <PatternPanel pattern={round.selectedPattern} />
                )}

                {/* Guesser UI */}
                {isGuesser && (
                  <GuesserPanel onGuess={makeGuess} />
                )}
              </div>
            )}
          </div>

          {/* Mobile Nav */}
          <MobileTabs currentView={view} onViewChange={setView} />

          {/* Chat (mobile) */}
          <div className={`lg:hidden ${view !== 'chat' ? 'hidden' : ''}`}>
            <div className="bg-white/30 backdrop-blur-xl border border-white/80 rounded-2xl h-[400px] flex flex-col overflow-hidden shadow-2xl">
              <div className="px-4 py-3 border-b border-white/60 font-semibold text-sm text-gray-900">{t('game.chat')}</div>
              <div className="flex-1 min-h-0">
                <Chat
                  messages={messages}
                  myId={myId}
                  players={players}
                  onSend={sendMessage}
                  disabled={phase === 'voting' && !isGuesser}
                />
              </div>
            </div>
          </div>

          {/* Scores (mobile) */}
          <div className={`lg:hidden ${view !== 'scores' ? 'hidden' : ''}`}>
            <div className="bg-white/30 backdrop-blur-xl border border-white/80 rounded-2xl p-4 shadow-2xl">
              <h3 className="font-semibold mb-3 text-gray-900">{t('game.scores')}</h3>
              <ScoreBoard
                players={players}
                myId={myId}
                guesserId={round?.guesserId}
              />
            </div>
          </div>
        </div>

        {/* Sidebar (desktop) */}
        <div className="hidden lg:flex flex-col w-80 xl:w-96 border-s border-white/40 min-h-0 bg-white/30 backdrop-blur-xl text-gray-900">
          {/* Scores */}
          <div className="border-b border-white/60 p-4">
            <h3 className="font-semibold text-sm text-gray-400 uppercase tracking-wider mb-3">{t('game.scores')}</h3>
            <ScoreBoard
              players={players}
              myId={myId}
              guesserId={round?.guesserId}
            />
          </div>

          {/* Chat */}
          <div className="flex-1 flex flex-col min-h-0">
            <div className="px-4 py-3 border-b border-white/60 flex items-center justify-between">
              <h3 className="font-semibold text-sm text-gray-900">{t('game.chat')}</h3>
              {messages.length > 0 && (
                <span className="badge-purple text-xs">{messages.length}</span>
              )}
            </div>
            <div className="flex-1 min-h-0">
              <Chat
                messages={messages}
                myId={myId}
                players={players}
                onSend={sendMessage}
                disabled={false}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Round result overlay */}
      {showRoundResult && roundResultData && (
        <RoundResultOverlay
          result={roundResultData}
          countdown={countdown}
          onClose={closeResult}
        />
      )}

    </div>
  );
}
