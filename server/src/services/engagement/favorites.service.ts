import {
  findFavoriteKeysForRecruiter,
  toggleFavoriteForRecruiter,
} from "@queries/engagement-favorites.queries";

export async function getFavoritesForRecruiter(
  userId: string
): Promise<Awaited<ReturnType<typeof findFavoriteKeysForRecruiter>>> {
  return await findFavoriteKeysForRecruiter(userId);
}

export async function toggleFavoriteForRecruiterFlow(
  input: Parameters<typeof toggleFavoriteForRecruiter>[0]
): Promise<Awaited<ReturnType<typeof toggleFavoriteForRecruiter>>> {
  return await toggleFavoriteForRecruiter(input);
}
