import type { PearchSearchParams } from "@hirelens/contracts/rest-pearch-admin";

/**
 * Search settings for the Pearch API (used by company profile enrichment).
 * These are fixed defaults; the admin-editable settings table was removed.
 */
export interface IPearchEffectiveConfig {
  params: PearchSearchParams;
}

const PEARCH_SEARCH_DEFAULTS: PearchSearchParams = {
  type: "fast",
  insights: true,
  high_freshness: false,
  strict_filters: false,
  filter_out_no_emails: false,
  filter_out_no_phones: true,
  filter_out_no_phones_or_emails: false,
  limit: 10,
  time_budget: 120,
  fill_with_low_confidence_results: false,
  reveal_emails: false,
  reveal_phones: true,
  profile_scoring: true,
  async: false,
  custom_filters_mode: "smart",
  offset: 0,
};

export function getEffectivePearchParams(): Promise<IPearchEffectiveConfig> {
  return Promise.resolve({ params: { ...PEARCH_SEARCH_DEFAULTS } });
}
