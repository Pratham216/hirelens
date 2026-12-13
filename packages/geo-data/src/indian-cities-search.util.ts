export const CITY_ALIASES: Record<string, string[]> = {
  bengaluru: ["bangalore", "banglore", "blr"],
  mumbai: ["bombay", "bom"],
  kolkata: ["calcutta", "ccu"],
  chennai: ["madras", "maa"],
  gurgaon: ["gurugram"],
  gurugram: ["gurgaon"],
};

function matchTierScore(
  target: string,
  q: string,
  scores: readonly [number, number, number]
): number {
  if (target === q) {
    return scores[0];
  }
  if (target.startsWith(q)) {
    return scores[1];
  }
  if (target.includes(q)) {
    return scores[2];
  }
  return 0;
}

function checkAliasMatches(s: string, q: string): number {
  const aliases = CITY_ALIASES[s];
  if (!aliases) {
    return 0;
  }
  let best = 0;
  for (const alias of aliases) {
    const score = matchTierScore(alias, q, [95, 75, 45]);
    if (score > best) {
      best = score;
    }
  }
  return best;
}

function checkFuzzyMatch(str: string, q: string): boolean {
  let qIdx = 0;
  for (const char of str) {
    if (char === q[qIdx]) {
      qIdx++;
    }
    if (qIdx === q.length) {
      return true;
    }
  }
  return false;
}

const TRAILING_PUNCTUATION_REGEX = /[\s.]+$/;

export function getMatchScore(city: string, query: string): number {
  const s = city.toLowerCase();
  const q = query.trim().toLowerCase().replace(TRAILING_PUNCTUATION_REGEX, "");

  if (!q) {
    return 0;
  }

  const primaryScore = matchTierScore(s, q, [100, 80, 50]);
  if (primaryScore > 0) {
    return primaryScore;
  }

  const aliasScore = checkAliasMatches(s, q);
  if (aliasScore > 0) {
    return aliasScore;
  }

  if (checkFuzzyMatch(s, q)) {
    return 20;
  }

  const aliases = CITY_ALIASES[s];
  if (aliases) {
    for (const alias of aliases) {
      if (checkFuzzyMatch(alias, q)) {
        return 15;
      }
    }
  }

  return 0;
}
