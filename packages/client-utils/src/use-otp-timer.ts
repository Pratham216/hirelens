import { useCallback, useEffect, useRef, useState } from "react";

const INITIAL_COUNT = 30;
const COUNTDOWN_INTERVAL_MS = 1000;

export interface UseOtpTimerReturn {
  timer: number;
  isResend: boolean;
  startTimer: () => void;
}

export const useOtpTimer = (): UseOtpTimerReturn => {
  const [timer, setTimer] = useState(INITIAL_COUNT);
  const intervalRef = useRef<number | null>(null);

  const clearTimerInterval = useCallback(() => {
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const startTimer = useCallback(() => {
    clearTimerInterval();
    setTimer(INITIAL_COUNT);
    intervalRef.current = window.setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1) {
          clearTimerInterval();
          return 0;
        }
        return prev - 1;
      });
    }, COUNTDOWN_INTERVAL_MS);
  }, [clearTimerInterval]);

  useEffect(() => {
    startTimer();
    return () => {
      clearTimerInterval();
    };
  }, [startTimer, clearTimerInterval]);

  const isResend = timer > 0;

  return {
    timer,
    isResend,
    startTimer,
  };
};
