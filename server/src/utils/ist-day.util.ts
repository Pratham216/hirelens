const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

export function istDayStart(at: Date): Date {
  const shifted = at.getTime() + IST_OFFSET_MS;
  const istMidnight = shifted - (((shifted % DAY_MS) + DAY_MS) % DAY_MS);
  return new Date(istMidnight - IST_OFFSET_MS);
}

export function istDayKey(at: Date): string {
  return new Date(istDayStart(at).getTime() + IST_OFFSET_MS)
    .toISOString()
    .slice(0, 10);
}

export function previousIstDayWindow(now: Date): { start: Date; end: Date } {
  const end = istDayStart(now);
  return { start: new Date(end.getTime() - DAY_MS), end };
}

export function lastIstHourBoundary(now: Date, hour: number): Date {
  const todayAt = istDayStart(now).getTime() + hour * HOUR_MS;
  return new Date(todayAt <= now.getTime() ? todayAt : todayAt - DAY_MS);
}
