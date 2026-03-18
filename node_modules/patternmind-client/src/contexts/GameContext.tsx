import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { getSocket, connectSocket } from '../socket';
import { RoomState, ChatMessage, LobbyUpdate, PlayerProfile, Language } from '../types';
import { useAuth } from './AuthContext';
import { gameApi } from '../services/gameApi';

type AppScreen = 'onboarding' | 'lobby' | 'game' | 'profile';

interface GameContextValue {
  screen: AppScreen;
  setScreen: (s: AppScreen) => void;
  connected: boolean;
  roomState: RoomState | null;
  lobbyData: LobbyUpdate | null;
  messages: ChatMessage[];
  lastGuessResult: { correct: boolean; pattern?: { text: string } } | null;
  // Actions
  joinLobby: (profile: PlayerProfile) => void;
  joinPublicMatch: () => void;
  createPrivateRoom: () => void;
  joinRoom: (roomId: string) => void;
  startGame: () => void;
  submitVote: (patternId: string) => void;
  submitCustomPattern: (text: string, description: string) => void;
  sendMessage: (content: string, targetId?: string) => void;
  makeGuess: (guess: string) => void;
  leaveRoom: () => void;
  error: string | null;
  clearError: () => void;
}

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const { profile, updateProfile } = useAuth();
  const [screen, setScreen] = useState<AppScreen>('lobby');
  const [connected, setConnected] = useState(false);
  const [roomState, setRoomState] = useState<RoomState | null>(null);
  const [lobbyData, setLobbyData] = useState<LobbyUpdate | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [lastGuessResult, setLastGuessResult] = useState<{ correct: boolean; pattern?: { text: string } } | null>(null);
  const currentRoomId = useRef<string | null>(null);

  useEffect(() => {
    const socket = getSocket();

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));

    socket.on('lobby_update', (data: LobbyUpdate) => {
      setLobbyData(data);
    });

    socket.on('game_state', (state: RoomState) => {
      setRoomState(state);
      if (state.currentRound) {
        setMessages(state.currentRound.messages || []);
      }
    });

    socket.on('message', (msg: ChatMessage) => {
      setMessages(prev => [...prev, msg]);
    });

    socket.on('room_created', ({ roomId, state }: { roomId: string; state: RoomState }) => {
      currentRoomId.current = roomId;
      setRoomState(state);
      setMessages([]);
      setScreen('game');
    });

    socket.on('room_joined', ({ roomId, state }: { roomId: string; state: RoomState }) => {
      currentRoomId.current = roomId;
      setRoomState(state);
      setMessages([]);
      setScreen('game');
    });

    socket.on('player_joined', ({ state }: { state: RoomState }) => {
      setRoomState(state);
    });

    socket.on('player_left', ({ state }: { state: RoomState }) => {
      setRoomState(state);
    });

    socket.on('guess_made', (data: { playerId: string; guess: string; correct: boolean; pattern?: { text: string } }) => {
      setLastGuessResult({ correct: data.correct, pattern: data.pattern });
    });

    socket.on('guess_result', (result: { correct: boolean; pattern?: { text: string } }) => {
      setLastGuessResult(result);
    });


    socket.on('game_end', (data: { winnerId: string; finalScores: Array<{ id: string; score: number }> }) => {
      if (profile) {
        const myScore = data.finalScores.find(s => s.id === profile.id);
        if (myScore) {
          updateProfile({ totalMatches: (profile.totalMatches || 0) + 1 });
          if (data.winnerId === profile.id) {
            updateProfile({ totalWins: (profile.totalWins || 0) + 1 });
          }
        }
      }
    });

    socket.on('room_error', ({ message }: { message: string }) => {
      setError(message);
    });

    socket.on('error', ({ message }: { message: string }) => {
      setError(message);
    });

    connectSocket();

    return () => {
      socket.off('connect');
      socket.off('disconnect');
      socket.off('lobby_update');
      socket.off('game_state');
      socket.off('message');
      socket.off('room_created');
      socket.off('room_joined');
      socket.off('player_joined');
      socket.off('player_left');
      socket.off('guess_made');
      socket.off('guess_result');
      socket.off('game_end');
      socket.off('room_error');
      socket.off('error');
    };
  }, []);  // eslint-disable-line react-hooks/exhaustive-deps

  // When socket connects and profile is available, join lobby (avoids stale closure from connect handler)
  useEffect(() => {
    if (connected && profile) {
      const socket = getSocket();
      if (typeof socket.id === 'string') gameApi.joinLobby(profile, socket.id);
    }
  }, [connected, profile]);

  const joinLobby = useCallback((p: PlayerProfile) => {
    const socket = getSocket();
    const sid = socket.id;
    if (sid) gameApi.joinLobby(p, sid);
  }, []);

  const joinPublicMatch = useCallback(() => {
    if (!profile) return;
    gameApi.joinPublicMatch({ playerId: profile.id, language: profile.language, profile });
  }, [profile]);

  const createPrivateRoom = useCallback(() => {
    if (!profile) return;
    gameApi.createRoom({ playerId: profile.id, type: 'private', language: profile.language, profile });
  }, [profile]);

  const joinRoom = useCallback((roomId: string) => {
    if (!profile) return;
    gameApi.joinRoom({ playerId: profile.id, roomId });
  }, [profile]);

  const startGame = useCallback(() => {
    if (!profile || !currentRoomId.current) return;
    gameApi.startGame({ roomId: currentRoomId.current, playerId: profile.id });
  }, [profile]);

  const submitVote = useCallback((patternId: string) => {
    if (!profile || !currentRoomId.current) return;
    gameApi.submitVote({ roomId: currentRoomId.current, playerId: profile.id, patternId });
  }, [profile]);

  const submitCustomPattern = useCallback((text: string, description: string) => {
    if (!profile || !currentRoomId.current) return;
    gameApi.submitCustomPattern({
      roomId: currentRoomId.current,
      playerId: profile.id,
      pattern: { text, description, category: 'custom', language: profile.language },
    });
  }, [profile]);

  const sendMessage = useCallback((content: string, targetId?: string) => {
    if (!profile || !currentRoomId.current) return;
    gameApi.sendMessage({ roomId: currentRoomId.current, playerId: profile.id, content, targetId });
  }, [profile]);

  const makeGuess = useCallback((guess: string) => {
    if (!profile || !currentRoomId.current) return;
    gameApi.makeGuess({ roomId: currentRoomId.current, playerId: profile.id, guess });
  }, [profile]);


  const leaveRoom = useCallback(() => {
    if (!profile || !currentRoomId.current) return;
    gameApi.leaveRoom(currentRoomId.current, profile.id);
    currentRoomId.current = null;
    setRoomState(null);
    setMessages([]);
    setScreen('lobby');
    gameApi.getLobby();
  }, [profile]);

  const clearError = useCallback(() => setError(null), []);

  return (
    <GameContext.Provider value={{
      screen, setScreen, connected, roomState, lobbyData, messages,
      lastGuessResult,
      joinLobby, joinPublicMatch, createPrivateRoom, joinRoom,
      startGame, submitVote, submitCustomPattern, sendMessage,
      makeGuess, leaveRoom,
      error, clearError,
    }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used within GameProvider');
  return ctx;
}
