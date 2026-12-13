import { useRef, useState } from "react";
import { useIntersectionObserver, useInterval } from "usehooks-ts";

export function useElapsedTimeLabel(isActive: boolean): string {
  const [elapsedTime, setElapsedTime] = useState("");
  const startTimeRef = useRef<number | null>(null);
  const prevIsActiveRef = useRef(isActive);
  if (prevIsActiveRef.current !== isActive) {
    prevIsActiveRef.current = isActive;
    if (isActive) {
      startTimeRef.current = Date.now();
    } else {
      startTimeRef.current = null;
    }
  } else if (isActive && startTimeRef.current === null) {
    startTimeRef.current = Date.now();
  }
  const displayTime = isActive ? elapsedTime : "";

  useInterval(
    () => {
      const ms = Date.now() - (startTimeRef.current ?? Date.now());
      const s = ms / 1000;
      setElapsedTime(
        s < 60
          ? `${s.toFixed(1)}s`
          : `${Math.floor(s / 60)}m ${(s % 60).toFixed(0)}s`
      );
    },
    isActive ? 100 : null
  );

  return displayTime;
}

interface TrackerElapsedLabelOptions {
  isActive: boolean;
  getTotalTime: () => number;
  formatTime: (ms: number) => string;
}

export function useTrackerElapsedLabel({
  isActive,
  getTotalTime,
  formatTime,
}: TrackerElapsedLabelOptions): string {
  const [elapsedTime, setElapsedTime] = useState("");

  useInterval(
    () => {
      setElapsedTime(formatTime(getTotalTime()));
    },
    isActive ? 100 : null
  );

  return isActive ? elapsedTime : "";
}

interface UseInfiniteScrollRefOptions {
  isLoading: boolean;
  hasNextPage: boolean;
  fetchNextPage: () => void;
}

export function useInfiniteScrollRef({
  isLoading,
  hasNextPage,
  fetchNextPage,
}: UseInfiniteScrollRefOptions): (node: HTMLElement | null) => void {
  const { ref } = useIntersectionObserver({
    threshold: 0,
    onChange: (isIntersecting) => {
      if (isIntersecting && hasNextPage && !isLoading) {
        fetchNextPage();
      }
    },
  });

  return ref;
}
