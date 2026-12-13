import { pearchService } from "../../external/adapters/pearch-external.adapter";
import type { PearchCompany } from "../../external/schemas/pearch.schema";
import { extractDomainFromUrl, isLinkedInHost } from "./input-parse.util";

export function fetchPearchCompanyData(
  slug: string,
  companyLinkedinInput: string
): Promise<PearchCompany> {
  if (!companyLinkedinInput.includes(".")) {
    return pearchService.getCompanyEnrichment({
      linkedin_slug: slug,
    });
  }
  const domain = extractDomainFromUrl(companyLinkedinInput);
  if (domain && !isLinkedInHost(domain) && domain !== slug) {
    return pearchService.getCompanyEnrichment({
      domain,
    });
  }
  return pearchService.getCompanyEnrichment({
    linkedin_slug: slug,
  });
}
