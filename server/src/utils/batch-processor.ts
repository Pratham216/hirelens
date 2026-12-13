import { logger } from "./logger";

export async function processWithConcurrency<T, R>(
  items: T[],
  concurrency: number,
  processor: (item: T, index: number) => Promise<R>
): Promise<{
  results: R[];
  errors: Array<{ item: T; index: number; error: unknown }>;
}> {
  const results: R[] = [];
  const errors: Array<{ item: T; index: number; error: unknown }> = [];

  logger.info(
    `Processing ${items.length} items with max concurrency of ${concurrency}`
  );

  let nextIndex = 0;

  const runLane = async (): Promise<void> => {
    while (nextIndex < items.length) {
      const index = nextIndex;
      nextIndex += 1;
      const item = items[index] as T;
      const startedAt = Date.now();
      try {
        results[index] = await processor(item, index);
      } catch (error: unknown) {
        errors.push({ item, index, error });
        logger.error(
          `Error processing item ${index + 1} after ${Date.now() - startedAt}ms:`,
          error instanceof Error ? error.message : String(error)
        );
      }
    }
  };

  const laneCount = Math.max(1, Math.min(concurrency, items.length || 1));
  await Promise.all(Array.from({ length: laneCount }, () => runLane()));

  errors.sort((left, right) => left.index - right.index);

  logger.info(
    `Completed processing ${items.length} items: ${items.length - errors.length} successful, ${errors.length} failed`
  );
  return { results, errors };
}
