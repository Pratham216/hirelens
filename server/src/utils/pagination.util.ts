export interface Pagination {
  page: number;
  limit: number;
  skip: number;
}

export function parsePagination(
  input: { page?: unknown; limit?: unknown },
  defaults: { page?: number; limit?: number; maxLimit?: number } = {}
): Pagination {
  const defaultPage = defaults.page ?? 1;
  const defaultLimit = defaults.limit ?? 12;
  const page = Math.max(1, Math.floor(Number(input.page)) || defaultPage);
  const parsedLimit = Math.max(
    1,
    Math.floor(Number(input.limit)) || defaultLimit
  );
  const limit =
    defaults.maxLimit === undefined
      ? parsedLimit
      : Math.min(parsedLimit, defaults.maxLimit);
  return { page, limit, skip: (page - 1) * limit };
}
