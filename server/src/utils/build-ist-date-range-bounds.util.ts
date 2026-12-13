export function buildIstDateRangeBounds(
  fromDateOnly: string,
  toDateOnly: string
): { from: Date; to: Date } {
  return {
    from: new Date(`${fromDateOnly.trim()}T00:00:00.000+05:30`),
    to: new Date(`${toDateOnly.trim()}T23:59:59.999+05:30`),
  };
}
