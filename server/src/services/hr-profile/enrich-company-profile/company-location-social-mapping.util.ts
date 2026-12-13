import type { PearchCompany } from "../../external/schemas/pearch.schema";

export function extractIndustry(pearchData: PearchCompany): string | null {
  const primary = pearchData.industry ?? pearchData.industries;
  const candidates = (Array.isArray(primary) ? primary : [primary])
    .filter((entry): entry is string => typeof entry === "string")
    .map((entry) => entry.trim())
    .filter(Boolean);
  if (candidates.length > 0) {
    return candidates.slice(0, 3).join(", ");
  }
  const specialties = (pearchData.specialties ?? [])
    .map((entry) => entry.trim())
    .filter(Boolean);
  if (specialties.length > 0) {
    return specialties.slice(0, 3).join(", ");
  }
  return null;
}

export function extractHeadquarters(pearchData: PearchCompany): string | null {
  const hq = pearchData.headquarters;
  if (hq) {
    return [hq.city, hq.state, hq.country].filter(Boolean).join(", ");
  }
  const locations = pearchData.locations ?? [];
  if (locations.length > 0) {
    return String(locations[0]);
  }
  return null;
}

export function extractSocialUrls(pearchData: PearchCompany): {
  facebook: string | null;
  instagram: string | null;
} {
  let facebook: string | null = null;
  let instagram: string | null = null;
  for (const item of pearchData.social_urls ?? []) {
    const u = item.toLowerCase();
    if (!facebook && u.includes("facebook.com")) {
      facebook = item;
    }
    if (!instagram && u.includes("instagram.com")) {
      instagram = item;
    }
  }
  return { facebook, instagram };
}
