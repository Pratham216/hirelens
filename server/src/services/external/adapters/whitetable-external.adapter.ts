import axios from "axios";
import { WHITETABLE_API_URL } from "../../../constants/services-api-urls.constants";
import { isLocalEnv } from "../../../utils/app-env";
import { parseJsonUnknown } from "../../../utils/parse-json-safe.util";
import { getEnv } from "../../../utils/runtime-config.util";
import type { ParsedResume } from "../../openai/utils/gpt-resume-post-processing/post-processor-types.util";
import { registerExternalService } from "../external-service-registry.service";
import { GPTResumeSchema } from "../schemas/resume.schema";
import { createEphemeralPublicResumeUrl } from "./create-ephemeral-public-resume-url.util";
import { HttpExternalService } from "./http-external-service.service";

const E2E_STUB_RESUME = {
  resume: {
    About: {
      Name: "E2e Test Candidate",
      Mobile: ["9000000000"],
      Email: "candidate@example.com",
      Linkedin: null,
      About: null,
    },
    WorkExperience: [
      {
        Timeline: { Start: "2022-03", End: "2026-08" },
        Title: "Senior Frontend Engineer",
        Company: "Brightline Technologies",
        Location: null,
        Skills: ["React", "TypeScript", "Node.js", "MongoDB"],
        Type: null,
        Description: ["Built React and TypeScript hiring tools."],
      },
    ],
    Internships: [],
    Projects: [],
    Publications: [],
    Education: [
      {
        College: "Mumbai University",
        Degree: "B.Tech Computer Engineering",
        Course: null,
        Timeline: { Start: "2018-08", End: "2022-05" },
        CGPA: null,
      },
    ],
    CandidateOverall: {
      Skills: ["React", "TypeScript", "Node.js", "MongoDB"],
      LookingFor: null,
      Hobbies: [],
      SpokenLanguages: [],
      Extracurriculars: [],
      Awards: [],
      Achievements: [],
      Certificates: [],
    },
    Weblinks: null,
    Misc: null,
  },
};

class WhiteTableExternalService extends HttpExternalService {
  constructor() {
    super("whitetable", {
      timeoutMs: 30_000,
      maxAttempts: 1,
      failureThreshold: 5,
      resetTimeoutMs: 30_000,
    });
  }

  isConfigured(): boolean {
    return Boolean(getEnv("WHITETABLE_API_TOKEN"));
  }

  protected getHeaders(): Record<string, string> {
    const token = getEnv("WHITETABLE_API_TOKEN") ?? "";
    return {
      "Content-Type": "application/json",
      token,
    };
  }

  async parseResume(resumeURL: string): Promise<ParsedResume> {
    if (isLocalEnv && getEnv("WHITETABLE_DISABLED") === "1") {
      return GPTResumeSchema.parse(E2E_STUB_RESUME);
    }

    const ephemeral = await createEphemeralPublicResumeUrl(resumeURL);
    try {
      const data = await this.run<unknown>(
        { operation: "parse-resume" },
        async (signal) => {
          const response = await axios.post(
            WHITETABLE_API_URL,
            { resume: ephemeral.url },
            {
              headers: this.getHeaders(),

              timeout: 30_000,
              signal,
            }
          );
          return response.data;
        }
      );
      const payload = typeof data === "string" ? parseJsonUnknown(data) : data;
      return GPTResumeSchema.parse(payload);
    } finally {
      await ephemeral.cleanup();
    }
  }
}

export const whiteTableService = new WhiteTableExternalService();

registerExternalService(whiteTableService);
