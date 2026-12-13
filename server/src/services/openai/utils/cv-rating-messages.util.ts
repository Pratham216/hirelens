import { sanitizeCvContentForPrompt } from "../../../utils/sanitize-cv-content-for-prompt.util";

const CV_RATING_SYSTEM_PROMPT = "Rate the CV based on the provided JD Grading.";

function buildCvRatingUserContent(cvContent: string): string {
  return `Do not miss and repeat any point from JD Grading while scoring against uploaded CV's and CV Should be graded on the cronological order of skill points of JD Grading only Please do not repeat pointers in other and in same sections
         CV Content:\n\n${sanitizeCvContentForPrompt(cvContent)}`;
}

export function buildCvRatingMessages(
  jdGrading: unknown,
  cvContent: string,
  analyserPrompt: string
) {
  return [
    { role: "system" as const, content: CV_RATING_SYSTEM_PROMPT },
    { role: "assistant" as const, content: analyserPrompt },
    {
      role: "assistant" as const,
      content: `JD Grading:\n\n${JSON.stringify(jdGrading)}`,
    },
    {
      role: "user" as const,
      content: buildCvRatingUserContent(cvContent),
    },
  ];
}
