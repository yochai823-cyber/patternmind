import { getSocket } from '../socket';
import {
  PlayerProfile,
  Language,
  RoomType,
  Pattern,
} from '../types';

/**
 * Service layer for game-related socket events
 * Provides clean, typed wrappers around socket.io events
 */

export interface JoinPublicMatchParams {
  playerId: string;
  language: Language;
  profile?: PlayerProfile;
}

export interface CreateRoomParams {
  playerId: string;
  type: RoomType;
  language: Language;
  profile?: PlayerProfile;
}

export interface JoinRoomParams {
  playerId: string;
  roomId: string;
}

export interface StartGameParams {
  roomId: string;
  playerId: string;
}

export interface SubmitVoteParams {
  roomId: string;
  playerId: string;
  patternId: string;
}

export interface SubmitCustomPatternParams {
  roomId: string;
  playerId: string;
  pattern: Omit<Pattern, 'id'>;
}

export interface SendMessageParams {
  roomId: string;
  playerId: string;
  content: string;
  targetId?: string;
}

export interface MakeGuessParams {
  roomId: string;
  playerId: string;
  guess: string;
}


export interface UpdateProfileParams {
  playerId: string;
  profile: Partial<PlayerProfile>;
}

export const gameApi = {
  /**
   * Join the lobby
   */
  joinLobby(profile: PlayerProfile, socketId: string): void {
    const socket = getSocket();
    socket.emit('join_lobby', { profile, socketId });
  },

  /**
   * Join a public match
   */
  joinPublicMatch(params: JoinPublicMatchParams): void {
    const socket = getSocket();
    socket.emit('join_public', { playerId: params.playerId, language: params.language, profile: params.profile });
  },

  /**
   * Create a private room
   */
  createRoom(params: CreateRoomParams): void {
    const socket = getSocket();
    socket.emit('create_room', { playerId: params.playerId, type: params.type, language: params.language, profile: params.profile });
  },

  /**
   * Create a demo room
   */
  createDemoRoom(playerId: string, language: Language, profile: PlayerProfile): void {
    const socket = getSocket();
    socket.emit('create_demo_room', { playerId, language, profile });
  },

  /**
   * Join a room by ID
   */
  joinRoom(params: JoinRoomParams): void {
    const socket = getSocket();
    socket.emit('join_room', params);
  },

  /**
   * Start the game (host only)
   */
  startGame(params: StartGameParams): void {
    const socket = getSocket();
    socket.emit('start_game', params);
  },

  /**
   * Submit a vote for a pattern
   */
  submitVote(params: SubmitVoteParams): void {
    const socket = getSocket();
    socket.emit('submit_vote', params);
  },

  /**
   * Submit a custom pattern
   */
  submitCustomPattern(params: SubmitCustomPatternParams): void {
    const socket = getSocket();
    socket.emit('submit_custom_pattern', params);
  },

  /**
   * Send a chat message
   */
  sendMessage(params: SendMessageParams): void {
    const socket = getSocket();
    socket.emit('send_message', params);
  },

  /**
   * Make a guess (guesser only)
   */
  makeGuess(params: MakeGuessParams): void {
    const socket = getSocket();
    socket.emit('make_guess', params);
  },


  /**
   * Leave the current room
   */
  leaveRoom(roomId: string, playerId: string): void {
    const socket = getSocket();
    socket.emit('leave_room', { roomId, playerId });
  },

  /**
   * Update player profile
   */
  updateProfile(params: UpdateProfileParams): void {
    const socket = getSocket();
    socket.emit('update_profile', params);
  },

  /**
   * Request lobby data
   */
  getLobby(): void {
    const socket = getSocket();
    socket.emit('get_lobby');
  },
};
