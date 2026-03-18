import { useMemo } from 'react';
import { RoomState } from '../../../types';

/**
 * Hook for managing player numbers in game
 * Returns a map of playerId -> playerNumber and helper functions
 */
export function usePlayerNumbers(roomState: RoomState | null) {
  const playerNumberMap = useMemo(() => {
    if (!roomState?.players) return new Map<string, number>();
    
    const map = new Map<string, number>();
    // Assign numbers based on order in players array (or randomize if needed)
    roomState.players.forEach((player, index) => {
      map.set(player.id, index + 1);
    });
    
    return map;
  }, [roomState?.players]);

  const getPlayerNumber = (playerId: string): number | undefined => {
    return playerNumberMap.get(playerId);
  };

  const getPlayerById = (playerId: string) => {
    return roomState?.players.find(p => p.id === playerId);
  };

  return {
    playerNumberMap,
    getPlayerNumber,
    getPlayerById,
  };
}
