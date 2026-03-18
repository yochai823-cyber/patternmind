import { useState, useEffect } from 'react';
import { RoomState, PlayerInRoom } from '../../../types';

interface RoundResultData {
  correct: boolean;
  pattern: string;
  guesserName: string;
}

/**
 * Hook for managing round result display
 */
export function useRoundResult(
  lastGuessResult: { correct: boolean; pattern?: { text: string } } | null,
  roomState: RoomState | null
) {
  const [showRoundResult, setShowRoundResult] = useState(false);
  const [roundResultData, setRoundResultData] = useState<RoundResultData | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);

  const round = roomState?.currentRound;
  const players = roomState?.players || [];
  const phase = roomState?.phase;

  // Show round results when guess result arrives
  useEffect(() => {
    if (lastGuessResult) {
      setShowRoundResult(true);
      if (round?.selectedPattern) {
        const guesser = players.find(p => p.id === round.guesserId);
        setRoundResultData({
          correct: lastGuessResult.correct,
          pattern: lastGuessResult.pattern?.text || round.selectedPattern.text,
          guesserName: guesser?.name || '?',
        });
      }
    }
  }, [lastGuessResult, round, players]);

  // Handle round_end phase with countdown
  useEffect(() => {
    if (phase === 'round_end') {
      setShowRoundResult(true);
      let sec = 5;
      setCountdown(sec);
      const interval = setInterval(() => {
        sec--;
        setCountdown(sec);
        if (sec <= 0) {
          clearInterval(interval);
          setShowRoundResult(false);
          setCountdown(null);
          setRoundResultData(null);
        }
      }, 1000);
      return () => clearInterval(interval);
    } else {
      // Reset when phase changes away from round_end
      if ((phase as string) !== 'round_end') {
        setShowRoundResult(false);
        setCountdown(null);
        setRoundResultData(null);
      }
    }
  }, [phase]);

  const closeResult = () => {
    setShowRoundResult(false);
    setCountdown(null);
    setRoundResultData(null);
  };

  return {
    showRoundResult,
    roundResultData,
    countdown,
    closeResult,
  };
}
