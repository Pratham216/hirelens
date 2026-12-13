import { format, isToday, isYesterday } from "date-fns";

export function formatChatDayLabel(
  date: string | Date | number,
  now: Date = new Date()
): string {
  const value = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(value.getTime())) {
    return "";
  }
  if (isToday(value)) {
    return "Today";
  }
  if (isYesterday(value)) {
    return "Yesterday";
  }
  if (value.getFullYear() === now.getFullYear()) {
    return format(value, "MMMM d");
  }
  return format(value, "MMMM d, yyyy");
}

export function getChatDayKey(date: string | Date | number): string {
  const value = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(value.getTime())) {
    return "";
  }
  return format(value, "yyyy-MM-dd");
}

export function formatChatExactTime(
  date: string | Date | number | null | undefined
): string {
  if (date == null) {
    return "";
  }
  const value = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(value.getTime())) {
    return "";
  }
  return format(value, "h:mm a");
}

export function formatDurationMs(ms: number): string {
  if (ms < 1000) {
    return `${ms.toFixed(0)}ms`;
  }
  const seconds = ms / 1000;
  if (seconds < 60) {
    return `${seconds.toFixed(1)}s`;
  }
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = (seconds % 60).toFixed(0);
  return `${minutes}m ${remainingSeconds}s`;
}

interface Timer {
  startTime: number;
  stepName: string;
}

class TimeTracker {
  private readonly timers: Map<string, Timer> = new Map();
  private readonly stepTimes: Map<string, number> = new Map();
  private totalStartTime: number | null = null;

  startTimer(stepName: string): string {
    const timerId = `${stepName}-${Date.now()}-${Math.random()}`;
    this.timers.set(timerId, {
      startTime: performance.now(),
      stepName,
    });

    if (this.totalStartTime === null) {
      this.totalStartTime = performance.now();
    }

    return timerId;
  }

  endTimer(timerId: string): number {
    const timer = this.timers.get(timerId);
    if (!timer) {
      return 0;
    }

    const elapsed = performance.now() - timer.startTime;
    const existingTime = this.stepTimes.get(timer.stepName) || 0;
    this.stepTimes.set(timer.stepName, existingTime + elapsed);
    this.timers.delete(timerId);

    return elapsed;
  }

  getTotalTime(): number {
    if (this.totalStartTime === null) {
      return 0;
    }
    return performance.now() - this.totalStartTime;
  }

  getStepTimes(): Record<string, number> {
    const result: Record<string, number> = {};
    this.stepTimes.forEach((time, step) => {
      result[step] = time;
    });
    return result;
  }

  resetTimers(): void {
    this.timers.clear();
    this.stepTimes.clear();
    this.totalStartTime = null;
  }

  formatTime(ms: number): string {
    return formatDurationMs(ms);
  }
}

export const timeTracker = new TimeTracker();

export function formatAdminTimestamp(
  date: string | Date | null | undefined
): string {
  if (date == null) {
    return "—";
  }
  const value = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(value.getTime())) {
    return "—";
  }
  return format(value, "d MMM yyyy, h:mm:ss a");
}
