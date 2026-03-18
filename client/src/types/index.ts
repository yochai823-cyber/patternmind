export type Language = 'en' | 'he';

export type RoomType = 'public' | 'private';

export type AvatarType = 'human' | 'animal' | 'mythological';
export type Gender = 'male' | 'female' | 'other';
export type SkinTone = '' | '🏻' | '🏼' | '🏽' | '🏾' | '🏿';

export interface AvatarConfig {
  type: AvatarType;
  character: string;
  gender: Gender;
  primaryColor: string;
  skinTone: SkinTone;
  // Advanced customization for realistic AI avatars
  hairStyle?: string;
  hairColor?: string;
  eyeColor?: string;
  bodyColor?: string;
}

export type SocialProvider = 'google' | 'facebook' | 'none';

export interface PlayerProfile {
  id: string;
  name: string;
  avatar: AvatarConfig;
  totalWins: number;
  totalMatches: number;
  rating: number;
  language: Language;
  // Social Login fields
  socialProvider?: SocialProvider;
  socialId?: string;
  avatarUrl?: string; // Real profile picture URL from social provider
  displayName?: string; // Full name from social provider
}

export interface Pattern {
  id: string;
  text: string;
  description: string;
  category: string;
  language: Language;
  examples?: string[];
}

export type GamePhase = 'waiting' | 'voting' | 'guessing' | 'round_end' | 'game_end';

export interface ChatMessage {
  id: string;
  playerId: string;
  playerName: string;
  content: string;
  timestamp: number;
  isPrivate?: boolean;
  targetId?: string;
}

export interface Vote {
  playerId: string;
  patternId: string;
}

export interface RoundState {
  roundNumber: number;
  guesserId: string;
  patterns: Pattern[];
  selectedPattern: Pattern | null;
  votes: Vote[];
  messages: ChatMessage[];
  guessAttempts: number;
  phase: 'voting' | 'guessing' | 'ended';
  winnerId?: string;
  guessCorrect?: boolean;
  customPatternSubmissions: Array<{ playerId: string; pattern: Pattern }>;
  timerEnd?: number;
}

export interface PlayerInRoom {
  id: string;
  name: string;
  avatar: AvatarConfig;
  avatarUrl?: string;
  score: number;
  totalWins: number;
  totalMatches: number;
  isAI: boolean; // always false on client
  isOnline: boolean;
  isCreator: boolean;
  socketId: string;
}

export interface RoomState {
  id: string;
  type: 'public' | 'private';
  hostId: string;
  players: PlayerInRoom[];
  phase: GamePhase;
  currentRound: RoundState | null;
  roundNumber: number;
  maxPlayers: number;
  minPlayers: number;
  aiCount: number;
  winner: string | null;
  language: Language;
  createdAt: number;
}

export interface LobbyPlayer {
  id: string;
  name: string;
  avatar: AvatarConfig;
  avatarUrl?: string;
  totalWins: number;
  isOnline: boolean;
}

export interface LobbyUpdate {
  players: LobbyPlayer[];
  rooms: RoomInfo[];
  leaderboard: LobbyPlayer[];
}

export interface RoomInfo {
  id: string;
  type: 'public' | 'private';
  playerCount: number;
  phase: string;
  language: Language;
}
