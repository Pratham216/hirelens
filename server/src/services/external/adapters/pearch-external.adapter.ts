import axios, { type AxiosResponse } from "axios";
import { logger } from "../../../utils/logger";
import { getEnv } from "../../../utils/runtime-config.util";
import { getEffectivePearchParams } from "../../pearch/pearch-config.service";
import { registerExternalService } from "../external-service-registry.service";
import {
  type PearchCompany,
  type PearchProfileResponse,
  type PearchSearchParams,
  type PearchSearchResponse,
  pearchCompanyResponseSchema,
  pearchCompanySchema,
  pearchProfileResponseSchema,
  pearchSearchResponseSchema,
} from "../schemas/pearch.schema";
import { HttpExternalService } from "./http-external-service.service";

const PEARCH_BASE_URL = "https://api.pearch.ai";

interface PearchSearchResult {
  response: PearchSearchResponse;
  paramsUsed: IPearchSearchParams;
}

export type IPearchSearchParams = PearchSearchParams;

type PearchCompanyEnrichmentParams =
  | { linkedin_slug: string; domain?: undefined }
  | { domain: string; linkedin_slug?: undefined };

class PearchExternalService extends HttpExternalService {
  constructor() {
    super("pearch", {
      timeoutMs: 0,
      maxAttempts: 1,
      failureThreshold: 5,
      resetTimeoutMs: 30_000,
    });
  }

  isConfigured(): boolean {
    return Boolean(getEnv("PEARCH_API_KEY"));
  }

  protected getHeaders(): Record<string, string> {
    const apiKey = getEnv("PEARCH_API_KEY");
    if (!apiKey) {
      logger.error("❌ CRITICAL: PEARCH_API_KEY is not defined in .env");
    }
    return {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    };
  }

  async search(params: IPearchSearchParams): Promise<PearchSearchResult> {
    const { params: defaultSearchBody } = await getEffectivePearchParams();
    const body: IPearchSearchParams = {
      ...defaultSearchBody,
      ...params,
      reveal_emails: params.reveal_emails ?? defaultSearchBody.reveal_emails,
      reveal_phones: params.reveal_phones ?? defaultSearchBody.reveal_phones,
      limit: params.limit ?? defaultSearchBody.limit,
      offset: defaultSearchBody.offset + (params.offset ?? 0),
    };
    const response = await this.run<AxiosResponse>(
      { operation: "search", timeoutMs: 0 },
      (signal) =>
        axios.post(`${PEARCH_BASE_URL}/v2/search`, body, {
          headers: this.getHeaders(),
          signal,
        })
    );
    return {
      response: pearchSearchResponseSchema.parse(response.data),
      paramsUsed: body,
    };
  }

  async getProfilePhonesOnly(docid: string): Promise<PearchProfileResponse> {
    const response = await this.run<AxiosResponse>(
      { operation: "reveal-phones", timeoutMs: 0 },
      (signal) =>
        axios.get(`${PEARCH_BASE_URL}/v1/profile`, {
          params: { docid, reveal_phones: true },
          headers: this.getHeaders(),
          signal,
        })
    );
    return pearchProfileResponseSchema.parse(response.data);
  }

  async getProfileEmailsOnly(docid: string): Promise<PearchProfileResponse> {
    const response = await this.run<AxiosResponse>(
      { operation: "reveal-emails", timeoutMs: 0 },
      (signal) =>
        axios.get(`${PEARCH_BASE_URL}/v1/profile`, {
          params: { docid, reveal_emails: true },
          headers: this.getHeaders(),
          signal,
        })
    );
    return pearchProfileResponseSchema.parse(response.data);
  }

  async getCompanyEnrichment(
    params: PearchCompanyEnrichmentParams
  ): Promise<PearchCompany> {
    const queryParams: Record<string, string> =
      params.linkedin_slug === undefined
        ? { domain: params.domain }
        : { linkedin_slug: params.linkedin_slug };

    const apiKey = getEnv("PEARCH_API_KEY");
    const response = await this.run<AxiosResponse>(
      { operation: "company-enrichment", timeoutMs: 0 },
      (signal) =>
        axios.get(`${PEARCH_BASE_URL}/v2/company`, {
          params: queryParams,
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          signal,
        })
    );
    const parsed = pearchCompanyResponseSchema.parse(response.data);
    return parsed.company ?? parsed.data ?? pearchCompanySchema.parse(parsed);
  }
}

export const pearchService = new PearchExternalService();

registerExternalService(pearchService);
