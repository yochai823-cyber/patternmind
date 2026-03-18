import { useState, useEffect } from 'react';

/**
 * Hook for managing round timer
 */
export function useRoundTimer(timerEnd?: number) {
  const [timeLeft, setTimeLeft] = useState<number>(timerEnd ? Math.max(0, Math.ceil((timerEnd - Date.now()) / 1000)) : 0);

  useEffect(() => {
    if (!timerEnd) {
      setTimeLeft(0);
      return;
    }

    const interval = setInterval(() => {
      const left = Math.max(0, Math.ceil((timerEnd - Date.now()) / 1000));
      setTimeLeft(left);
      if (left === 0) {
        clearInterval(interval);
      }
    }, 250);

    return () => clearInterval(interval);
  }, [timerEnd]);

  return timeLeft;
}
