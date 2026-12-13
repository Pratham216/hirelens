let citiesCache: readonly string[] | null = null;
let citiesByLower: Map<string, string> | null = null;
let loadPromise: Promise<readonly string[]> | null = null;

export function loadIndianCitiesList(): Promise<readonly string[]> {
  if (citiesCache) {
    return Promise.resolve(citiesCache);
  }

  if (!loadPromise) {
    loadPromise = import("./cities").then(({ citiesInIndia }) => {
      citiesCache = citiesInIndia;
      citiesByLower = new Map(
        citiesInIndia.map((city) => [city.toLowerCase(), city])
      );
      return citiesInIndia;
    });
  }

  return loadPromise;
}

const EMPTY_CITIES: readonly string[] = [];

export function getIndianCitiesListSync(): readonly string[] {
  return citiesCache ?? EMPTY_CITIES;
}

export function isValidIndianCity(value: string): boolean {
  if (!citiesByLower) {
    return false;
  }
  return citiesByLower.has(value.trim().toLowerCase());
}

export function getCanonicalIndianCity(value: string): string | null {
  if (!citiesByLower) {
    return null;
  }
  return citiesByLower.get(value.trim().toLowerCase()) ?? null;
}
