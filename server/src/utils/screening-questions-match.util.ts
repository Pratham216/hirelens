import { normalizeScreeningKey } from "./normalize-screening-key.util";

export interface ScreeningAnswer {
  question: string;
  answer: string;
  type?: string;
  options?: string[];
}
interface RawScreeningAnswer {
  question?: string | { question?: string };
  answer?: string | string[];
}

export const normalizeCandidateAnswers = (
  screeningQuestions: unknown
): Array<{ question: string; answer: string }> => {
  if (!Array.isArray(screeningQuestions)) {
    return [];
  }
  return screeningQuestions.map((ans: RawScreeningAnswer) => {
    const qText =
      typeof ans?.question === "object" && ans?.question?.question
        ? ans.question.question
        : ans?.question || "";
    const aText = Array.isArray(ans?.answer)
      ? ans.answer.join(", ")
      : (ans?.answer ?? "");
    return { question: String(qText), answer: aText };
  });
};

const getPredefinedMetadata = (
  questionText: string
): { type?: string; options?: string[] } => {
  const textLower = normalizeScreeningKey(questionText);
  if (textLower.includes("current location")) {
    return { type: "short_answer", options: [] };
  }
  if (
    textLower.includes("current ctc") ||
    (textLower.includes("current") && textLower.includes("salary"))
  ) {
    return { type: "short_answer", options: [] };
  }
  if (
    textLower.includes("expected ctc") ||
    (textLower.includes("expected") && textLower.includes("salary"))
  ) {
    return { type: "short_answer", options: [] };
  }
  if (
    textLower.includes("notice period") ||
    textLower.includes("available to join")
  ) {
    return {
      type: "single_choice",
      options: ["15Days", "30Days", "45Days", "60Days", "61Days"],
    };
  }
  if (textLower.includes("college tier")) {
    return {
      type: "single_choice",
      options: ["Tier 1", "Tier 2", "Tier 3"],
    };
  }
  return {};
};

const getCustomMetadata = (
  questionText: string,
  customQuestions?: Array<{
    question?: string;
    type?: string;
    options?: string[];
  }>
): { type?: string; options?: string[] } => {
  const textLower = normalizeScreeningKey(questionText);
  const match = customQuestions?.find(
    (cq) => normalizeScreeningKey(cq.question) === textLower
  );
  if (match) {
    return {
      type: match.type,
      options: match.options,
    };
  }
  return {};
};

const buildMatchedAnswer = (
  qText: string,
  answerObj?: ScreeningAnswer,
  customQuestions?: Array<{
    question?: string;
    type?: string;
    options?: string[];
  }>
): ScreeningAnswer => {
  const customMeta = getCustomMetadata(qText, customQuestions);
  const meta = customMeta.type ? customMeta : getPredefinedMetadata(qText);

  return {
    question: qText,
    answer: answerObj && answerObj.answer !== "" ? answerObj.answer : "",
    type: meta.type || "short_answer",
    options: meta.options || [],
  };
};

export const matchAnswersToQuestions = (
  allDefinedQuestions: string[],
  candidateAnswers: ScreeningAnswer[],
  customQuestions?: Array<{
    question?: string;
    type?: string;
    options?: string[];
  }>
): ScreeningAnswer[] => {
  const normalizedAnswers = new Map<string, ScreeningAnswer>();

  for (const ans of candidateAnswers) {
    const normalizedKey = normalizeScreeningKey(ans.question);
    if (normalizedKey && !normalizedAnswers.has(normalizedKey)) {
      normalizedAnswers.set(normalizedKey, ans);
    }
  }

  const matchedQuestions: ScreeningAnswer[] = allDefinedQuestions.map(
    (qText: string) => {
      const normalizedQuestion = normalizeScreeningKey(qText);
      const found = normalizedAnswers.get(normalizedQuestion);

      const exactMatch = candidateAnswers.find(
        (ans) => normalizeScreeningKey(ans.question) === normalizedQuestion
      );

      return buildMatchedAnswer(qText, found || exactMatch, customQuestions);
    }
  );

  for (const candidateAnswer of candidateAnswers) {
    const candidateQuestionNormalized = normalizeScreeningKey(
      candidateAnswer.question
    );
    const isAlreadyIncluded = matchedQuestions.some(
      (mq) => normalizeScreeningKey(mq.question) === candidateQuestionNormalized
    );

    if (!isAlreadyIncluded && candidateQuestionNormalized) {
      matchedQuestions.push(
        buildMatchedAnswer(
          candidateAnswer.question,
          candidateAnswer,
          customQuestions
        )
      );
    }
  }

  return matchedQuestions;
};
