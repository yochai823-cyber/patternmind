import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { useGame } from '../contexts/GameContext';
import { AvatarDisplay } from '../components/Avatar';
import { LobbyPlayer, RoomInfo } from '../types';
import { setLanguage } from '../i18n/index';

type LobbyTab = 'home' | 'leaderboard' | 'games';

export default function Lobby() {
  const { t, i18n } = useTranslation();
  const { profile, updateProfile, resetOnboarding } = useAuth();
  const { lobbyData, joinPublicMatch, createPrivateRoom, joinRoom, setScreen, connected, leaveRoom } = useGame();
  const [tab, setTab] = useState<LobbyTab>('home');
  const [joinCode, setJoinCode] = useState('');
  const [searching, setSearching] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const dir = i18n.language === 'he' ? 'rtl' : 'ltr';

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Preload background image
  useEffect(() => {
    const img = new Image();
    const imagePath = isMobile ? '/assets/loby_m.png' : '/assets/loby.png';
    img.src = imagePath;
    img.onload = () => setImageLoaded(true);
    img.onerror = () => {
      console.warn('Failed to load lobby background image');
      setImageLoaded(false);
    };
  }, [isMobile]);

  const handleJoinPublic = () => {
    setSearching(true);
    joinPublicMatch();
  };

  const handleCreatePrivate = () => {
    createPrivateRoom();
  };

  const handleJoinByCode = () => {
    if (joinCode.trim()) {
      joinRoom(joinCode.trim().toUpperCase());
    }
  };

  const handleLanguageSwitch = (lang: 'en' | 'he') => {
    setLanguage(lang);
    updateProfile({ language: lang });
  };

  const winRate = profile
    ? profile.totalMatches > 0
      ? Math.round((profile.totalWins / profile.totalMatches) * 100)
      : 0
    : 0;

  // Determine background image based on screen size
  const backgroundImage = isMobile ? '/assets/loby_m.png' : '/assets/loby.png';

  return (
    <div className="min-h-screen relative overflow-hidden bg-dark-900" dir={dir}>
      {/* Luxury Hotel Background */}
      <div 
        className="fixed inset-0 z-0 transition-opacity duration-500"
        style={{
          backgroundImage: imageLoaded ? `url(${backgroundImage})` : 'none',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          opacity: imageLoaded ? 1 : 0,
        }}
      >
        {/* No overlay - let the beautiful hotel show through completely */}
        <div className="absolute inset-0" />
      </div>

      {/* Content - Sidebar Layout */}
      <div className="relative z-10 min-h-screen flex">
        {/* Left Sidebar - All content here */}
        <aside className="hidden lg:block w-96 bg-white/90 backdrop-blur-md border-r border-gray-200 shadow-2xl min-h-screen sticky top-0 overflow-y-auto">
          <div className="p-6 space-y-6 text-gray-900">
            {/* Header */}
            <header className="flex items-center justify-between pb-4 border-b border-gray-200">
              <div className="flex items-center gap-3">
                <span className="text-2xl">🧠</span>
                <h1 className="text-xl font-semibold text-gray-900">{t('lobby.title')}</h1>
              </div>
              <div className="flex items-center gap-2">
                {/* Connection status */}
                <div className={`flex items-center gap-1.5 text-xs px-2 py-1 rounded-full ${connected ? 'bg-accent-emerald/10 text-accent-emerald' : 'bg-accent-rose/10 text-accent-rose'}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${connected ? 'bg-accent-emerald animate-pulse' : 'bg-accent-rose'}`} />
                  {connected ? t('lobby.live') : t('lobby.disconnected')}
                </div>

                {/* Language switcher */}
                <div className="flex bg-gray-100 rounded-lg p-0.5 border border-gray-200">
                  <button
                    onClick={() => handleLanguageSwitch('en')}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
                      i18n.language === 'en' ? 'bg-primary-600 text-white' : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >EN</button>
                  <button
                    onClick={() => handleLanguageSwitch('he')}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
                      i18n.language === 'he' ? 'bg-primary-600 text-white' : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >עב</button>
                </div>
                {/* Exit button */}
                <button
                  onClick={() => {
                    if (confirm(t('lobby.confirmExit'))) {
                      leaveRoom();
                      resetOnboarding();
                      window.location.href = '/';
                    }
                  }}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-700"
                  title={t('lobby.exit')}
                >
                  <span className="text-lg">🚪</span>
                </button>
              </div>
            </header>

            {/* Profile card */}
            {profile && (
              <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
                <div className="flex flex-col items-center text-center gap-4">
                  <AvatarDisplay
                    config={profile.avatar}
                    size={80}
                    showOnline
                    isOnline={connected}
                    avatarUrl={profile.avatarUrl}
                  />
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900 mb-2">{profile.name}</h2>
                    <div className="flex flex-col gap-2 items-center">
                      <span className="px-3 py-1 rounded-full bg-gray-100 text-gray-800 text-sm">
                        🏆 {profile.totalWins} {t('lobby.wins')}
                      </span>
                      <span className="px-3 py-1 rounded-full bg-gray-100 text-gray-700 text-sm">
                        🎮 {profile.totalMatches} {t('lobby.matches')}
                      </span>
                      {winRate > 0 && (
                        <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-sm">
                          📈 {winRate}%
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => setScreen('profile')}
                    className="mt-3 w-full rounded-xl border border-gray-300 px-3 py-2 text-sm font-medium text-gray-800 hover:bg-gray-100 transition-colors"
                  >
                    ✏️ {t('lobby.editProfile')}
                  </button>
                </div>
              </div>
            )}


            {/* Navigation tabs */}
            <div className="flex bg-gray-100 rounded-xl p-1.5 border border-gray-200 gap-1.5">
              {(['home', 'games', 'leaderboard'] as LobbyTab[]).map(t_tab => (
                <button
                  key={t_tab}
                  onClick={() => setTab(t_tab)}
                  className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all capitalize ${
                    tab === t_tab ? 'bg-primary-600 text-white' : 'text-gray-700 hover:bg-white'
                  }`}
                >
                  {t_tab === 'home' ? `🏠 ${t('lobby.home')}` : t_tab === 'games' ? `🎮 ${t('lobby.activeGames')}` : `🏅 ${t('lobby.leaderboard')}`}
                </button>
              ))}
            </div>

            {/* Main Content - All in sidebar */}
            <div className="space-y-4">

            {/* Home Tab */}
            {tab === 'home' && (
              <div className="space-y-4 animate-fade-in">
            {/* Join Public */}
            <button
              onClick={handleJoinPublic}
              disabled={searching || !connected || !profile}
              className={`w-full bg-white border border-gray-200 rounded-xl p-4 hover:border-primary-300 hover:bg-gray-50 transition-all group disabled:opacity-50 disabled:cursor-not-allowed ${i18n.language === 'he' ? 'text-right' : 'text-left'}`}
            >
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-primary-50 rounded-2xl flex items-center justify-center text-3xl group-hover:bg-primary-100 transition-colors">
                  {searching ? <span className="animate-spin">⏳</span> : '🌐'}
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{t('lobby.joinPublic')}</h3>
                  <p className="text-gray-600 text-sm">{t('lobby.publicDesc')}</p>
                </div>
                <span className={`ms-auto text-gray-400 group-hover:text-primary-500 text-xl ${i18n.language === 'he' ? 'rotate-180' : ''}`}>→</span>
              </div>
            </button>

            {/* Create Private */}
            <button
              onClick={handleCreatePrivate}
              disabled={!connected || !profile}
              className={`w-full bg-white border border-gray-200 rounded-xl p-4 hover:border-purple-300 hover:bg-gray-50 transition-all group disabled:opacity-50 disabled:cursor-not-allowed ${i18n.language === 'he' ? 'text-right' : 'text-left'}`}
            >
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-purple-50 rounded-2xl flex items-center justify-center text-3xl group-hover:bg-purple-100 transition-colors">
                  🔒
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{t('lobby.createPrivate')}</h3>
                  <p className="text-gray-600 text-sm">{t('lobby.privateDesc')}</p>
                </div>
                <span className={`ms-auto text-gray-400 group-hover:text-purple-500 text-xl ${i18n.language === 'he' ? 'rotate-180' : ''}`}>→</span>
              </div>
            </button>

            {/* Join by Code */}
            <div className="bg-white border border-gray-200 rounded-xl p-4">
              <h3 className="font-semibold mb-3 text-gray-900">{t('lobby.joinByCode')}</h3>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={joinCode}
                  onChange={e => setJoinCode(e.target.value.toUpperCase())}
                  onKeyDown={e => e.key === 'Enter' && handleJoinByCode()}
                  placeholder={t('lobby.codePlaceholder')}
                  className="input-field flex-1 uppercase font-mono tracking-widest"
                  maxLength={8}
                />
                <button onClick={handleJoinByCode} className="btn-primary">
                  {t('lobby.join')}
                </button>
              </div>
            </div>

            {/* Win conditions reminder */}
            <div className="bg-white border border-gray-200 rounded-xl p-4">
              <h3 className="font-semibold mb-3 text-sm text-gray-700 uppercase tracking-wider">{t('lobby.winConditions')}</h3>
              <div className="bg-gray-50 rounded-xl p-3">
                <div className="text-2xl mb-1">🎯</div>
                <div className="font-semibold text-sm text-gray-900">{t('lobby.scoreVictory')}</div>
                <div className="text-xs text-gray-600 mt-1">{t('game.humanTarget')}</div>
              </div>
            </div>
              </div>
            )}

            {/* Active Games Tab */}
            {tab === 'games' && (
              <div className="space-y-3 animate-fade-in">
            {!lobbyData?.rooms?.length ? (
              <div className="bg-white border border-gray-200 rounded-xl p-4 text-center py-8 text-gray-800">
                <div className="text-4xl mb-3">🎮</div>
                <p>{t('lobby.noGames')}</p>
              </div>
            ) : (
              lobbyData.rooms.map(room => (
                <RoomCard key={room.id} room={room} onJoin={() => joinRoom(room.id)} />
              ))
            )}
              </div>
            )}

            {/* Leaderboard Tab */}
            {tab === 'leaderboard' && (
              <div className="space-y-2 animate-fade-in">
            {!lobbyData?.leaderboard?.length ? (
              <div className="bg-white border border-gray-200 rounded-xl p-4 text-center py-8 text-gray-800">{t('lobby.noPlayers')}</div>
            ) : (
              lobbyData.leaderboard.slice(0, 20).map((player, index) => (
                <LeaderboardRow key={player.id} player={player} rank={index + 1} isMe={player.id === profile?.id} />
              ))
            )}
              </div>
            )}
            </div>
          </div>
        </aside>

        {/* Center Area - Empty, showing the beautiful hotel background */}
        <div className="flex-1 hidden lg:block" />

        {/* Mobile Content - Full width on mobile */}
        <div className="lg:hidden flex-1 min-h-screen relative">
          {/* Mobile Header with Menu Button */}
          <header className="bg-white/50 backdrop-blur-lg border-b border-white/20 sticky top-0 z-20 shadow-lg">
            <div className="px-4 py-3 flex items-center justify-between">
              <button
                onClick={() => setMobileSidebarOpen(true)}
                className="p-2 hover:bg-white/20 rounded-lg transition-colors"
              >
                <span className="text-2xl">☰</span>
              </button>
              <div className="flex items-center gap-3">
                <span className="text-2xl">🧠</span>
                <h1 className="text-xl font-bold text-gradient">{t('lobby.title')}</h1>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setScreen('profile')}
                  className="p-2 hover:bg-white/20 rounded-lg transition-colors text-white"
                  title={t('lobby.editProfile')}
                >
                  <span className="text-xl">👤</span>
                </button>
                {/* Connection status */}
                <div className={`flex items-center gap-1.5 text-xs px-2 py-1 rounded-full ${connected ? 'bg-accent-emerald/10 text-accent-emerald' : 'bg-accent-rose/10 text-accent-rose'}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${connected ? 'bg-accent-emerald animate-pulse' : 'bg-accent-rose'}`} />
                  {connected ? t('lobby.live') : t('lobby.disconnected')}
                </div>

                {/* Language switcher */}
                <div className="flex bg-dark-700 rounded-lg p-0.5 border border-dark-500">
                  <button
                    onClick={() => handleLanguageSwitch('en')}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all ${i18n.language === 'en' ? 'bg-primary-600 text-white' : 'text-gray-400 hover:text-gray-200'}`}
                  >EN</button>
                  <button
                    onClick={() => handleLanguageSwitch('he')}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all ${i18n.language === 'he' ? 'bg-primary-600 text-white' : 'text-gray-400 hover:text-gray-200'}`}
                  >עב</button>
                </div>
              </div>
            </div>
          </header>

          {/* Mobile Content when sidebar is closed - keep lobby background clean */}
          {!mobileSidebarOpen && (
            <div className="pointer-events-none select-none">
              {/* שום תוכן על התמונה – רק הכותרת העליונה והכפתור ☰ נשארים */}
            </div>
          )}

          {/* Mobile Sidebar Drawer */}
          {mobileSidebarOpen && (
            <>
              {/* Overlay */}
              <div
                className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                onClick={() => setMobileSidebarOpen(false)}
              />
              {/* Drawer (RTL - from right side) */}
              <aside className="fixed right-0 top-0 h-full w-80 bg-white/95 backdrop-blur-xl border-l border-gray-200 shadow-2xl z-50 overflow-y-auto lg:hidden">
              <div className="p-6 space-y-6 text-gray-900">
                  {/* Close Button */}
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-semibold text-gray-900">{t('lobby.title')}</h2>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          if (confirm(t('lobby.confirmExit'))) {
                            leaveRoom();
                            resetOnboarding();
                            window.location.href = '/';
                          }
                        }}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-700"
                        title={t('lobby.exit')}
                      >
                        <span className="text-lg">🚪</span>
                      </button>
                      <button
                        onClick={() => setMobileSidebarOpen(false)}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-700"
                      >
                        ✕
                      </button>
                    </div>
                  </div>

                  {/* Profile card */}
                  {profile && (
                    <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
                      <div className="flex flex-col items-center text-center gap-4">
                        <AvatarDisplay
                          config={profile.avatar}
                          size={80}
                          showOnline
                          isOnline={connected}
                          avatarUrl={profile.avatarUrl}
                        />
                        <div>
                          <h2 className="text-xl font-semibold text-gray-900 mb-2">{profile.name}</h2>
                          <div className="flex flex-col gap-2 items-center">
                            <span className="px-3 py-1 rounded-full bg-gray-100 text-gray-800 text-sm">
                              🏆 {profile.totalWins} {t('lobby.wins')}
                            </span>
                            <span className="px-3 py-1 rounded-full bg-gray-100 text-gray-700 text-sm">
                              🎮 {profile.totalMatches} {t('lobby.matches')}
                            </span>
                            {winRate > 0 && (
                              <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-sm">
                                📈 {winRate}%
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}


                  {/* Navigation tabs */}
                  <div className="flex bg-gray-100 rounded-xl p-1.5 border border-gray-200 gap-1.5">
                    {(['home', 'games', 'leaderboard'] as LobbyTab[]).map(t_tab => (
                      <button
                        key={t_tab}
                        onClick={() => { setTab(t_tab); setMobileSidebarOpen(false); }}
                        className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all capitalize ${
                          tab === t_tab ? 'bg-primary-600 text-white' : 'text-gray-700 hover:bg-white'
                        }`}
                      >
                        {t_tab === 'home' ? `🏠 ${t('lobby.home')}` : t_tab === 'games' ? `🎮 ${t('lobby.activeGames')}` : `🏅 ${t('lobby.leaderboard')}`}
                      </button>
                    ))}
                  </div>

                  {/* Content in drawer */}
                  {tab === 'home' && (
                    <div className="space-y-4">
                      <button
                        onClick={() => { handleJoinPublic(); setMobileSidebarOpen(false); }}
                        disabled={searching || !connected || !profile}
                        className={`w-full bg-white border border-gray-200 rounded-xl p-4 hover:border-primary-300 hover:bg-gray-50 transition-all group disabled:opacity-50 disabled:cursor-not-allowed ${i18n.language === 'he' ? 'text-right' : 'text-left'}`}
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-14 h-14 bg-primary-50 rounded-2xl flex items-center justify-center text-3xl">
                            {searching ? <span className="animate-spin">⏳</span> : '🌐'}
                          </div>
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900">{t('lobby.joinPublic')}</h3>
                            <p className="text-gray-600 text-sm">{t('lobby.publicDesc')}</p>
                          </div>
                        </div>
                      </button>

                      <button
                        onClick={() => { handleCreatePrivate(); setMobileSidebarOpen(false); }}
                        disabled={!connected || !profile}
                        className={`w-full bg-white border border-gray-200 rounded-xl p-4 hover:border-purple-300 hover:bg-gray-50 transition-all group disabled:opacity-50 disabled:cursor-not-allowed ${i18n.language === 'he' ? 'text-right' : 'text-left'}`}
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-14 h-14 bg-purple-50 rounded-2xl flex items-center justify-center text-3xl">
                            🔒
                          </div>
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900">{t('lobby.createPrivate')}</h3>
                            <p className="text-gray-600 text-sm">{t('lobby.privateDesc')}</p>
                          </div>
                        </div>
                      </button>

                      <div className="bg-white border border-gray-200 rounded-xl p-4">
                        <h3 className="font-semibold mb-3 text-gray-900">{t('lobby.joinByCode')}</h3>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={joinCode}
                            onChange={e => setJoinCode(e.target.value.toUpperCase())}
                            onKeyDown={e => e.key === 'Enter' && handleJoinByCode()}
                            placeholder={t('lobby.codePlaceholder')}
                            className="input-field flex-1 uppercase font-mono tracking-widest"
                            maxLength={8}
                          />
                          <button onClick={() => { handleJoinByCode(); setMobileSidebarOpen(false); }} className="btn-primary">
                            {t('lobby.join')}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </aside>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function RoomCard({ room, onJoin }: { room: RoomInfo; onJoin: () => void }) {
  const { t } = useTranslation();
  const canJoin = room.phase === 'waiting' && room.playerCount < 10;
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-3 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center text-lg">
          {room.type === 'public' ? '🌐' : '🔒'}
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono font-bold tracking-wider">{room.id}</span>
            <span className={`badge text-xs ${room.phase === 'waiting' ? 'badge-green' : 'badge-purple'}`}>
              {room.phase === 'waiting' ? t('lobby.openRoom') : t('lobby.inProgress')}
            </span>
            <span className="badge bg-dark-600 text-gray-400 border border-dark-500 text-xs">
              {room.language.toUpperCase()}
            </span>
          </div>
          <div className="text-sm text-gray-600">{t('lobby.playersCount', { count: room.playerCount })}</div>
        </div>
      </div>
      {canJoin && (
        <button onClick={onJoin} className="btn-secondary text-sm py-2 px-4">
          {t('lobby.joinGame')}
        </button>
      )}
    </div>
  );
}

function LeaderboardRow({ player, rank, isMe }: { player: LobbyPlayer; rank: number; isMe: boolean }) {
  const { t } = useTranslation();
  const medals: Record<number, string> = { 1: '🥇', 2: '🥈', 3: '🥉' };
  return (
    <div className={`flex items-center gap-2 p-2 rounded-lg transition-all border ${
      isMe ? 'bg-primary-50 border-primary-200' : 'bg-white border-gray-200 hover:bg-gray-50'
    }`}>
      <div className="w-8 text-center">
        {medals[rank] ? <span className="text-lg">{medals[rank]}</span> : <span className="text-gray-500 text-sm">#{rank}</span>}
      </div>
      <AvatarDisplay config={player.avatar} size={36} showOnline isOnline={player.isOnline} avatarUrl={player.avatarUrl} mode="lobby" />
      <div className="flex-1 min-w-0">
        <div className="font-medium truncate">{player.name}{isMe ? ` ${t('lobby.isYou')}` : ''}</div>
      </div>
      <div className="text-right">
        <div className="text-accent-gold font-bold">🏆 {player.totalWins}</div>
      </div>
    </div>
  );
}
