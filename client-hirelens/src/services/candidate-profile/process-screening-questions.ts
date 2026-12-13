import type { ScreeningQuestion } from "@/types/candidate-profile";

export const processScreeningQuestions = (
  screeningQuestions: Array<{
    question?: string;
    answer?: string | string[] | null;
    type?: string;
    options?: string[];
  }>
): ScreeningQuestion[] =>
  screeningQuestions?.map((q): ScreeningQuestion => {
    const questionText = q.question || "Unknown Question";
    let answerText: string;
    if (Array.isArray(q.answer)) {
      answerText = q.answer.join(", ");
    } else if (q.answer === null || q.answer === undefined) {
      answerText = "Not Available";
    } else {
      answerText = String(q.answer);
    }
    return {
      question: questionText,
      answer: answerText || "Not Available",
      type: q.type,
      options: q.options,
    };
  }) || [];
