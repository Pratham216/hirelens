import { findActiveJobListings } from "@queries/job-description-job-listings.queries";
import { parsePagination } from "../../utils/pagination.util";

export async function getActiveJobListingsFlow(
  query: Record<string, unknown>
): Promise<
  Awaited<ReturnType<typeof findActiveJobListings>> & {
    page: number;
    limit: number;
  }
> {
  const { page, limit } = parsePagination({
    page: query.page,
    limit: query.limit,
  });
  const result = await findActiveJobListings({ ...query, page, limit });
  return { ...result, page, limit };
}
