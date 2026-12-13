import { z } from "zod";
import type { CVGradingLike } from "../../types/openai-services-cv-grading-like.type";
import type { InitialRateCvArgs } from "../../types/openai-services-initial-rate-cv-args.type";
import { finalizeGrading } from "../../utils/finalize-grading.util";
import { getEnv } from "../../utils/runtime-config.util";
import {
  openai,
  zodResponseFormat,
} from "../external/adapters/openai-external.adapter";
import { CV_ANALYSER } from "./prompts/cv-analyser.prompt";
import { CVRatingResponse } from "./schemas/cv-rating.schema";
import { buildCvRatingMessages } from "./utils/cv-rating-messages.util";

const GRADING_MODEL = getEnv("GRADING_MODEL") || "gpt-6-luna";

async function runGptGrading(args: InitialRateCvArgs): Promise<CVGradingLike> {
  const { jdGrading, cvContent, technicalSkill, signal } = args;
  const baseMessages = buildCvRatingMessages(jdGrading, cvContent, CV_ANALYSER);
  const systemContent = baseMessages[0]?.content ?? "";
  const analyserContent = baseMessages[1]?.content ?? "";
  const jdContent = baseMessages[2]?.content ?? "";
  const userContent = baseMessages[3]?.content ?? "";

  const completion = await openai.chat.completions.parse(
    {
      model: GRADING_MODEL,
      messages: [
        { role: "system", content: systemContent },
        { role: "assistant", content: analyserContent },
        { role: "assistant", content: jdContent },
        { role: "user", content: userContent },
      ],
      response_format: zodResponseFormat(CVRatingResponse, "cvRating"),
      reasoning_effort: "medium",
      max_completion_tokens: 10_000,
    },
    ...(signal ? [{ signal }] : [])
  );

  const raw: unknown = completion.choices[0]?.message?.parsed;
  const validated = CVRatingResponse.parse(raw);

  return finalizeGrading(jdGrading, validated, technicalSkill);
}

export async function initialRateCV(
  args: InitialRateCvArgs
): Promise<CVGradingLike> {
  const { jdGrading, cvContent } = args;

  const plainGrading =
    typeof (jdGrading as { toObject?: unknown }).toObject === "function"
      ? (jdGrading as { toObject: () => unknown }).toObject()
      : jdGrading;
  const parsedGrading = z.record(z.string(), z.unknown()).parse(plainGrading);
  z.string().trim().min(1).parse(cvContent);

  return await runGptGrading({ ...args, jdGrading: parsedGrading });
}
