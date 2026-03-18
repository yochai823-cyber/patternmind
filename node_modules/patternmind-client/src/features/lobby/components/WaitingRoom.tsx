import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { RoomState, ChatMessage, PlayerInRoom } from '../../../types';
import { AvatarDisplay } from '../../../components/Avatar';
import Chat from '../../../components/Chat';

interface WaitingRoomProps {
  roomState: RoomState;
  myId: string;
  isHost: boolean;
  messages: ChatMessage[];
  players: PlayerInRoom[];
  onStart: () => void;
  onLeave: () => void;
  onSendMessage: (content: string) => void;
}

export function WaitingRoom({
  roomState,
  myId,
  isHost,
  messages,
  players,
  onStart,
  onLeave,
  onSendMessage,
}: WaitingRoomProps) {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);
  const canStart = roomState.players.filter(p => p.isOnline).length >= roomState.minPlayers;

  const copyCode = () => {
    navigator.clipboard.writeText(roomState.id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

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

  const { i18n } = useTranslation();
  const dir = i18n.language === 'he' ? 'rtl' : 'ltr';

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
        <header className="bg-white/30 backdrop-blur-xl border-b border-white/60 px-4 py-3 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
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
            <span className="font-semibold text-sm text-gray-900">{t('lobby.waitingForPlayers')}</span>
          </div>
          <div className="flex items-center gap-3">
            {roomState.type === 'private' && (
              <>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-600 font-semibold">{t('game.roomCode')}:</span>
                  <span className="text-sm text-gray-900 font-mono font-bold tracking-wider">{roomState.id}</span>
                </div>
                <div className="h-4 w-px bg-white/40" />
              </>
            )}
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-600 font-semibold">{t('game.players')}:</span>
              <span className="text-sm text-gray-900 font-semibold">{roomState.players.filter(p => p.isOnline).length}/{roomState.maxPlayers}</span>
            </div>
          </div>
        </header>
      </div>

      {/* Main layout – בדסקטופ הסיידבר (ניקוד+צ'אט) תמיד בצד שמאל */}
      <div className="relative z-10 flex-1 flex flex-col lg:flex-row-reverse min-h-0 overflow-hidden">
        {/* Main column */}
        <div className="flex-1 flex flex-col min-h-0 overflow-y-auto p-4 space-y-4">
          {/* Room code (mobile/centered) */}
          {roomState.type === 'private' && (
            <div className="bg-white/30 backdrop-blur-xl border border-white/80 rounded-2xl p-6 text-center shadow-2xl lg:hidden">
              <p className="text-sm text-gray-700 mb-2">{t('lobby.roomCode')}</p>
              <div className="flex items-center justify-center gap-3">
                <span className="text-4xl font-mono font-bold tracking-widest text-gray-900">{roomState.id}</span>
                <button onClick={copyCode} className="bg-white/50 text-gray-700 hover:bg-white/70 border border-white/60 font-medium px-4 py-2 rounded-xl text-sm transition-all">
                  {copied ? t('lobby.copied') : t('lobby.copyCode')}
                </button>
              </div>
            </div>
          )}

          {/* Players */}
          <div className="bg-white/30 backdrop-blur-xl border border-white/80 rounded-2xl p-6 shadow-2xl text-gray-900">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-gray-900">{t('lobby.players')}</h2>
              <span className="bg-green-100/60 text-green-800 border border-green-200/60 px-3 py-1 rounded-full text-xs font-semibold">{t('lobby.playersReady', { count: roomState.players.filter(p => p.isOnline).length, max: roomState.maxPlayers })}</span>
            </div>

            <div className="space-y-2">
              {roomState.players.map(player => (
                <div key={player.id} className="flex items-center gap-3 p-3 bg-white/40 border border-white/60 rounded-xl">
                  <AvatarDisplay config={player.avatar} size={36} showOnline isOnline={player.isOnline} avatarUrl={player.avatarUrl} mode="lobby" />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-900">{player.name}</span>
                      {player.id === myId && <span className="text-xs text-gray-600">{t('game.isYou')}</span>}
                      {player.isCreator && <span className="bg-yellow-100/60 text-yellow-800 border border-yellow-200/60 px-2 py-0.5 rounded text-xs font-semibold">{t('game.isHost')}</span>}
                    </div>
                    <div className="text-xs text-gray-700">🏆 {t('game.winsCount', { count: player.totalWins })}</div>
                  </div>
                  <span className={`text-xs ${player.isOnline ? 'text-green-700' : 'text-gray-600'}`}>
                    {player.isOnline ? t('lobby.online') : t('lobby.offline')}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Start button */}
          {isHost && (
            <button
              onClick={onStart}
              disabled={!canStart}
              className="btn-primary w-full py-4 text-lg"
            >
              {canStart ? t('lobby.startGame') + ' 🚀' : t('lobby.needMorePlayers', { min: roomState.minPlayers })}
            </button>
          )}
          {!isHost && (
            <div className="bg-white/30 backdrop-blur-xl border border-white/80 rounded-2xl text-center py-6 shadow-2xl">
              <div className="animate-pulse">⏳</div>
              <p className="mt-2 text-sm text-gray-700">{t('lobby.waitingForPlayers')}</p>
            </div>
          )}
        </div>

        {/* Sidebar (desktop) */}
        <div className="hidden lg:flex flex-col w-80 xl:w-96 border-s border-white/40 min-h-0 bg-white/30 backdrop-blur-xl text-gray-900">
          {/* Room code (desktop) */}
          {roomState.type === 'private' && (
            <div className="border-b border-white/60 p-4">
              <h3 className="font-semibold text-sm text-gray-400 uppercase tracking-wider mb-3">{t('lobby.roomCode')}</h3>
              <div className="flex items-center justify-center gap-3">
                <span className="text-3xl font-mono font-bold tracking-widest text-gray-900">{roomState.id}</span>
                <button onClick={copyCode} className="bg-white/50 text-gray-700 hover:bg-white/70 border border-white/60 font-medium px-3 py-1.5 rounded-xl text-xs transition-all">
                  {copied ? t('lobby.copied') : t('lobby.copyCode')}
                </button>
              </div>
            </div>
          )}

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
                onSend={onSendMessage}
                disabled={false}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
