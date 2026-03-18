export type Language = 'en' | 'he';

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

export type GamePhase =
  | 'waiting'
  | 'voting'
  | 'guessing'
  | 'round_end'
  | 'game_end';

export type RoomType = 'public' | 'private';

export interface Vote {
  playerId: string;
  patternId: string;
}

export interface ChatMessage {
  id: string;
  playerId: string;
  playerName: string;
  content: string;
  timestamp: number;
  isPrivate?: boolean;
  targetId?: string;
  isAI?: boolean;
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
  isAI: boolean;
  isOnline: boolean;
  isCreator: boolean;
  socketId: string;
}

export interface RoomState {
  id: string;
  type: RoomType;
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

// Socket event payloads
export interface JoinLobbyPayload {
  profile: PlayerProfile;
  socketId: string;
}

export interface CreateRoomPayload {
  type: RoomType;
  language: Language;
  playerId: string;
  profile?: PlayerProfile; // Optional profile data from client
}

export interface JoinRoomPayload {
  roomId: string;
  playerId: string;
}

export interface StartGamePayload {
  roomId: string;
  playerId: string;
}

export interface SubmitVotePayload {
  roomId: string;
  playerId: string;
  patternId: string;
}

export interface SubmitCustomPatternPayload {
  roomId: string;
  playerId: string;
  pattern: Omit<Pattern, 'id'>;
}

export interface SendMessagePayload {
  roomId: string;
  playerId: string;
  content: string;
  targetId?: string;
}

export interface MakeGuessPayload {
  roomId: string;
  playerId: string;
  guess: string;
}

export interface UpdateProfilePayload {
  playerId: string;
  profile: Partial<PlayerProfile>;
}

export interface LobbyPlayer {
  id: string;
  name: string;
  avatar: AvatarConfig;
  avatarUrl?: string;
  totalWins: number;
  isOnline: boolean;
}
