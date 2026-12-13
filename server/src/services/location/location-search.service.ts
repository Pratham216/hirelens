import { City, Country, State } from "country-state-city";

interface LocationOption {
  value: string;
  cityLower: string;
  stateLower: string;
  countryLower: string;
  labelLower: string;
}

interface LocationCache {
  staticOptions: LocationOption[];
  allCities: { name: string; countryCode: string; stateCode: string }[];
  countryNames: Map<string, string>;
  stateNames: Map<string, string>;
}

let cache: LocationCache | null = null;

function buildCache(): LocationCache {
  const countryNames = new Map<string, string>();
  const stateNames = new Map<string, string>();
  const staticOptions: LocationOption[] = [];
  const allCountries = Country.getAllCountries();

  for (const country of allCountries) {
    countryNames.set(country.isoCode, country.name);
    const countryLower = country.name.toLowerCase();
    staticOptions.push({
      value: country.name,
      cityLower: "",
      stateLower: "",
      countryLower,
      labelLower: countryLower,
    });

    const states = State.getStatesOfCountry(country.isoCode);
    for (const state of states) {
      stateNames.set(`${country.isoCode}:${state.isoCode}`, state.name);
      const stateLabel = `${state.name}, ${country.name}`;
      const stateLower = state.name.toLowerCase();
      staticOptions.push({
        value: stateLabel,
        cityLower: "",
        stateLower,
        countryLower,
        labelLower: stateLabel.toLowerCase(),
      });
    }
  }

  return {
    staticOptions,
    allCities: City.getAllCities(),
    countryNames,
    stateNames,
  };
}

function getCache(): LocationCache {
  if (!cache) {
    cache = buildCache();
  }
  return cache;
}

const TRAILING_PUNCTUATION_REGEX = /[\s.]+$/;

type MatchType = "exact" | "starts" | "includes" | null;

function classifyMatch(option: LocationOption, query: string): MatchType {
  if (
    option.cityLower === query ||
    option.stateLower === query ||
    option.countryLower === query
  ) {
    return "exact";
  }
  if (
    option.cityLower.startsWith(query) ||
    option.stateLower.startsWith(query) ||
    option.countryLower.startsWith(query)
  ) {
    return "starts";
  }
  if (option.labelLower.includes(query)) {
    return "includes";
  }
  return null;
}

export function searchLocations(query: string, limit = 10): string[] {
  const sanitized = query
    .trim()
    .toLowerCase()
    .replace(TRAILING_PUNCTUATION_REGEX, "");
  if (sanitized.length < 2) {
    return [];
  }
  const safeLimit = Math.min(Math.max(limit, 1), 25);

  const { staticOptions, allCities, countryNames, stateNames } = getCache();
  const seen = new Set<string>();
  const exact: string[] = [];
  const starts: string[] = [];
  const includes: string[] = [];
  const maxProbe = 200;

  const add = (value: string, match: MatchType): void => {
    if (!match || seen.has(value)) {
      return;
    }
    seen.add(value);
    if (match === "exact") {
      exact.push(value);
    } else if (match === "starts") {
      starts.push(value);
    } else {
      includes.push(value);
    }
  };

  for (const option of staticOptions) {
    add(option.value, classifyMatch(option, sanitized));
  }

  for (const city of allCities) {
    if (exact.length + starts.length + includes.length >= maxProbe) {
      break;
    }
    const countryName = countryNames.get(city.countryCode) ?? city.countryCode;
    const stateName =
      stateNames.get(`${city.countryCode}:${city.stateCode}`) ?? city.stateCode;
    const cityLabel = `${city.name}, ${stateName}, ${countryName}`;
    const cityLower = city.name.toLowerCase();
    const stateLower = stateName.toLowerCase();
    const countryLower = countryName.toLowerCase();
    add(
      cityLabel,
      classifyMatch(
        {
          value: cityLabel,
          cityLower,
          stateLower,
          countryLower,
          labelLower: cityLabel.toLowerCase(),
        },
        sanitized
      )
    );
  }

  return [...exact, ...starts, ...includes].slice(0, safeLimit);
}
