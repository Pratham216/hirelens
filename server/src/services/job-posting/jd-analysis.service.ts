import {
  cleanupTempResumeFile,
  downloadResumeToTempFile,
} from "@services/aws-s3/download-resume-to-temp-file.util";
import { z } from "zod";
import { StatusCodes } from "../../constants/status-codes";
import type { ApiResponse } from "../../types/common-response.types";
import type { ChatMessage } from "../../types/openai-services-chat-message.type";
import { extractTextFromFile } from "../../utils/document-parser";
import { isOpenAiMockEnabled } from "../external/adapters/openai.mock";
import {
  openai,
  zodResponseFormat,
} from "../external/adapters/openai-external.adapter";
import { JD_ANALYZER_PROMPT } from "../openai/prompts/jd-analyzer.prompt";
import {
  JDAnalysisResponse,
  JDSummaryResponse,
} from "../openai/schemas/jd-analysis.schema";
import { buildStage2Messages } from "../openai/utils/build-stage2-messages.util";
import { buildMockJdAnalysisResponse } from "./jd-analysis.mock";

export async function processJdFromS3Url(
  fileUrl: string
): Promise<{ jobDescription: string; tempFilePath: string | null }> {
  const download = await downloadResumeToTempFile(fileUrl);
  if (!download) {
    return Promise.reject(new Error("Blocked resume url"));
  }
  const tempFilePath = download.tempFilePath;

  try {
    const jobDescription = await extractTextFromFile(tempFilePath);
    return { jobDescription, tempFilePath: null };
  } finally {
    cleanupTempResumeFile(tempFilePath);
  }
}

export async function buildJdAnalysisResponse(
  jobDescription: string,
  uploadJDUrl: string | null
): Promise<ApiResponse> {
  const cleanJD = jobDescription
    .split("\n\n--- EXTRACTED HYPERLINKS ---")[0]
    .trim();
  const analysis = await analyzeJobDescriptionStage1(cleanJD);

  return {
    statusCode: StatusCodes.CREATED,
    message: "Company details saved successfully",
    data: {
      aiResponse: { response: analysis },
      jobDescription: cleanJD,
      uploadJDUrl,
    },
  } as ApiResponse;
}

function buildStage1Messages(jobDescription: string): ChatMessage[] {
  return [
    { role: "system", content: JD_ANALYZER_PROMPT },
    {
      role: "user",
      content: `**Divide the JD as many as possible points in every section**\nAnalyze the following Job Description:\n\n${jobDescription}`,
    },
  ];
}

export async function analyzeJobDescriptionStage1(
  jobDescription: string
): Promise<z.infer<typeof JDAnalysisResponse>> {
  if (isOpenAiMockEnabled()) {
    return buildMockJdAnalysisResponse(jobDescription);
  }
  const validatedJD = z.string().trim().min(1).parse(jobDescription);
  const raw = await completeJdAnalysis(
    buildStage1Messages(validatedJD),
    zodResponseFormat(
      JDAnalysisResponse,
      "jobDescriptionAnalysis"
    ) as Parameters<typeof openai.chat.completions.parse>[0]["response_format"]
  );
  return JDAnalysisResponse.parse(raw);
}

export async function analyzeJobDescriptionStage2(
  previousContent: string[]
): Promise<z.infer<typeof JDSummaryResponse>> {
  const validatedPrevious = z.array(z.string()).min(1).parse(previousContent);
  const raw = await completeJdAnalysis(
    buildStage2Messages(validatedPrevious),
    zodResponseFormat(JDSummaryResponse, "jobDescriptionSummary") as Parameters<
      typeof openai.chat.completions.parse
    >[0]["response_format"]
  );
  return JDSummaryResponse.parse(raw);
}
async function completeJdAnalysis(
  messages: ChatMessage[],
  responseFormat: Parameters<
    typeof openai.chat.completions.parse
  >[0]["response_format"]
): Promise<unknown> {
  const completion = await openai.chat.completions.parse({
    model: "gpt-4o",
    messages,
    response_format: responseFormat,
    temperature: 0.25,
  });

  return completion.choices[0].message.parsed;
}
