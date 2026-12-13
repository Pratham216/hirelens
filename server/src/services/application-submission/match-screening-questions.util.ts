import { normalizeNoticePeriodAnswer } from "../../utils/normalize-notice-period.util";
import { normalizeScreeningKey } from "../../utils/normalize-screening-key.util";

export interface ScreeningQuestion {
  question?: string;
  answer?: unknown;
}

const copyAnswer = (question: string, answer: unknown): unknown => {
  if (typeof answer !== "string") {
    return answer;
  }

  return normalizeNoticePeriodAnswer(question, answer);
};

export function matchPredefinedQuestions(
  targetPreDefined: string[],
  sourceQuestions: ScreeningQuestion[]
) {
  return targetPreDefined.map((qStr) => {
    const matched = sourceQuestions.find(
      (sq) =>
        sq &&
        typeof sq.question === "string" &&
        normalizeScreeningKey(sq.question) === normalizeScreeningKey(qStr)
    );
    return {
      question: qStr,
      answer:
        matched && matched.answer !== undefined
          ? copyAnswer(qStr, matched.answer)
          : "",
    };
  });
}

export function matchCustomQuestions(
  targetCustom: { question?: string }[],
  sourceQuestions: ScreeningQuestion[]
) {
  return targetCustom.map((cq) => {
    const qStr = cq?.question || "";
    const matched = sourceQuestions.find(
      (sq) =>
        sq &&
        typeof sq.question === "string" &&
        normalizeScreeningKey(sq.question) === normalizeScreeningKey(qStr)
    );
    return {
      question: qStr,
      answer:
        matched && matched.answer !== undefined
          ? copyAnswer(qStr, matched.answer)
          : "",
    };
  });
}

function isValidSourceQuestionEntry(
  sq: ScreeningQuestion | null | undefined
): sq is ScreeningQuestion & { question: string } {
  return Boolean(
    sq &&
      typeof sq.question === "string" &&
      sq.answer !== undefined &&
      sq.answer !== null
  );
}

function isMissingScreeningAnswer(answer: unknown): boolean {
  if (answer === "") {
    return true;
  }
  if (typeof answer === "string") {
    const normalizedAns = answer.trim().toLowerCase();
    return normalizedAns === "" || normalizedAns === "n/a";
  }
  return Array.isArray(answer) && answer.length === 0;
}

export function extractExtraQuestions(params: {
  sourceQuestions: ScreeningQuestion[];
  targetQuestionTexts: Set<string>;
}): { question: string; answer: unknown }[] {
  const { sourceQuestions, targetQuestionTexts } = params;
  const extraQuestions: { question: string; answer: unknown }[] = [];

  for (const sq of sourceQuestions) {
    if (!isValidSourceQuestionEntry(sq)) {
      continue;
    }

    const qText = sq.question.trim();
    if (!qText || targetQuestionTexts.has(normalizeScreeningKey(qText))) {
      continue;
    }

    if (isMissingScreeningAnswer(sq.answer)) {
      continue;
    }

    extraQuestions.push({
      question: qText,
      answer: sq.answer,
    });
  }

  return extraQuestions;
}
