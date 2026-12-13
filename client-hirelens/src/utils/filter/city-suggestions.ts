import { getMatchScore } from "@hirelens/geo-data/indian-cities-search";

export function filterCitiesByQuery(
  cities: readonly string[],
  query: string,
  exclude: string[] = [],
  limit?: number
): string[] {
  if (!query.trim()) {
    return [];
  }
  const ranked = cities
    .map((city) => ({ name: city, score: getMatchScore(city, query) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name))
    .map((item) => item.name)
    .filter((name) => !exclude.includes(name));
  return limit === undefined ? ranked : ranked.slice(0, limit);
}
