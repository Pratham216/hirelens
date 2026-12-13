export function createQueryKeyFactory<TScope extends string>(scope: TScope) {
  return {
    all: [scope] as const,
    of: <const TParts extends readonly unknown[]>(...parts: TParts) =>
      [scope, ...parts] as const,
  };
}
