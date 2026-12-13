export async function withHeartbeat<T>(
  task: () => Promise<T>,
  beat: () => Promise<unknown>,
  intervalMs = 30_000
): Promise<T> {
  const timer = setInterval(() => {
    beat().then(
      () => undefined,
      () => undefined
    );
  }, intervalMs);
  if (typeof timer.unref === "function") {
    timer.unref();
  }
  const settled = await task().then(
    (value) => ({ ok: true as const, value }),
    (error: unknown) => ({ ok: false as const, error })
  );
  clearInterval(timer);
  if (!settled.ok) {
    return Promise.reject(settled.error);
  }
  return settled.value;
}
