import { v4 as uuidv4 } from 'uuid';
import { Room } from './Room';
import {
  PlayerProfile, RoomState, ChatMessage, Language,
  LobbyPlayer, AvatarConfig, RoomType
} from '../types';

export class GameManager {
  private rooms: Map<string, Room> = new Map();
  private players: Map<string, PlayerProfile> = new Map();
  private socketToPlayer: Map<string, string> = new Map(); // socketId -> playerId
  private playerToSocket: Map<string, string> = new Map(); // playerId -> socketId
  private playerToRoom: Map<string, string> = new Map(); // playerId -> roomId

  // Callbacks for socket events
  private broadcastRoom?: (roomId: string, event: string, data: unknown) => void;
  private sendToPlayer?: (socketId: string, event: string, data: unknown) => void;
  private broadcastLobby?: (event: string, data: unknown) => void;

  onBroadcastRoom(cb: (roomId: string, event: string, data: unknown) => void): void {
    this.broadcastRoom = cb;
  }

  onSendToPlayer(cb: (socketId: string, event: string, data: unknown) => void): void {
    this.sendToPlayer = cb;
  }

  onBroadcastLobby(cb: (event: string, data: unknown) => void): void {
    this.broadcastLobby = cb;
  }

  registerPlayer(socketId: string, profile: PlayerProfile): void {
    this.players.set(profile.id, profile);
    this.socketToPlayer.set(socketId, profile.id);
    this.playerToSocket.set(profile.id, socketId);
  }

  getPlayer(playerId: string): PlayerProfile | undefined {
    return this.players.get(playerId);
  }

  getPlayerBySocket(socketId: string): PlayerProfile | undefined {
    const playerId = this.socketToPlayer.get(socketId);
    if (!playerId) return undefined;
    return this.players.get(playerId);
  }

  updatePlayer(playerId: string, updates: Partial<PlayerProfile>): void {
    const player = this.players.get(playerId);
    if (player) {
      this.players.set(playerId, { ...player, ...updates });
    }
  }

  disconnectPlayer(socketId: string): void {
    const playerId = this.socketToPlayer.get(socketId);
    if (!playerId) return;

    this.socketToPlayer.delete(socketId);

    // Mark offline in room
    const roomId = this.playerToRoom.get(playerId);
    if (roomId) {
      const room = this.rooms.get(roomId);
      if (room) {
        room.removePlayer(playerId);
      }
    }
  }

  createRoom(hostId: string, type: RoomType, language: Language): Room {
    const id = uuidv4().slice(0, 8).toUpperCase();
    const room = new Room(id, type, hostId, language);

    room.onStateChange((roomId, state) => {
      this.broadcastRoom?.(roomId, 'game_state', state);
    });

    room.onMessage((roomId, message, targetId) => {
      if (targetId) {
        // Private message - send to both sender and target
        const targetSocket = this.playerToSocket.get(targetId);
        const senderSocket = this.playerToSocket.get(message.playerId);
        if (targetSocket) this.sendToPlayer?.(targetSocket, 'message', message);
        if (senderSocket) this.sendToPlayer?.(senderSocket, 'message', message);
      } else {
        this.broadcastRoom?.(roomId, 'message', message);
      }
    });

    room.onGameEnd((roomId, winnerId, reason) => {
      const winner = this.players.get(winnerId);
      if (winner) {
        winner.totalMatches++;
        winner.totalWins++;
        this.players.set(winnerId, winner);
      }
      // Update all players' match count
      const roomState = room.getServerState();
      for (const player of roomState.players) {
        if (!room.isAIPlayer(player.id)) {
          const p = this.players.get(player.id);
          if (p) {
            p.totalMatches++;
            this.players.set(player.id, p);
          }
        }
      }
      this.broadcastRoom?.(roomId, 'game_end', {
        winnerId,
        reason,
        finalScores: roomState.players.map(p => ({ id: p.id, name: p.name, score: p.score })),
      });
    });

    this.rooms.set(id, room);
    return room;
  }

  joinRoom(playerId: string, roomId: string, socketId: string): { success: boolean; error?: string; room?: Room } {
    const room = this.rooms.get(roomId);
    if (!room) return { success: false, error: 'Room not found' };
    if (room.getPhase() !== 'waiting') return { success: false, error: 'Game already started' };

    const profile = this.players.get(playerId);
    if (!profile) return { success: false, error: 'Player not found' };

    const added = room.addPlayer({
      id: playerId,
      name: profile.name,
      avatar: profile.avatar,
      avatarUrl: profile.avatarUrl,
      score: 0,
      totalWins: profile.totalWins,
      totalMatches: profile.totalMatches,
      isAI: false,
      isOnline: true,
      isCreator: room.getHostId() === playerId,
      socketId,
    });

    if (!added) return { success: false, error: 'Room is full' };

    this.playerToRoom.set(playerId, roomId);
    return { success: true, room };
  }

  joinPublicMatch(playerId: string, socketId: string, language: Language): { roomId: string; created: boolean } {
    // Find available public room with same language
    for (const [id, room] of this.rooms) {
      if (
        room.getType() === 'public' &&
        room.getPhase() === 'waiting' &&
        room.getLanguage() === language &&
        room.getPlayers().filter(p => p.isOnline).length < 20
      ) {
        const result = this.joinRoom(playerId, id, socketId);
        if (result.success) return { roomId: id, created: false };
      }
    }

    // Create new public room
    const profile = this.players.get(playerId);
    if (!profile) return { roomId: '', created: false };

    const room = this.createRoom(playerId, 'public', language);
    this.joinRoom(playerId, room.getId(), socketId);
    return { roomId: room.getId(), created: true };
  }

  getRoom(roomId: string): Room | undefined {
    return this.rooms.get(roomId);
  }

  getPlayerRoom(playerId: string): Room | undefined {
    const roomId = this.playerToRoom.get(playerId);
    if (!roomId) return undefined;
    return this.rooms.get(roomId);
  }

  getLobbyPlayers(): LobbyPlayer[] {
    return Array.from(this.players.values()).map(p => ({
      id: p.id,
      name: p.name,
      avatar: p.avatar,
      avatarUrl: p.avatarUrl,
      totalWins: p.totalWins,
      isOnline: this.playerToSocket.has(p.id),
    }));
  }

  getLeaderboard(): LobbyPlayer[] {
    return this.getLobbyPlayers()
      .sort((a, b) => b.totalWins - a.totalWins)
      .slice(0, 50);
  }

  getActiveRooms(): Array<{ id: string; type: RoomType; playerCount: number; phase: string; language: Language }> {
    return Array.from(this.rooms.values())
      .filter(r => r.getPhase() !== 'game_end')
      .map(r => ({
        id: r.getId(),
        type: r.getType(),
        playerCount: r.getPlayers().filter(p => p.isOnline).length,
        phase: r.getPhase(),
        language: r.getLanguage(),
      }));
  }

  cleanupRoom(roomId: string): void {
    const room = this.rooms.get(roomId);
    if (room) {
      room.destroy();
      this.rooms.delete(roomId);
      // Clear player-to-room mappings
      for (const [pid, rid] of this.playerToRoom) {
        if (rid === roomId) this.playerToRoom.delete(pid);
      }
    }
  }
}
