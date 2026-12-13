export interface IScreeningCriteriaData {
  experience: Array<{
    question: string;
    importance: "Very Important" | "Important" | "Good to Have";
  }>;
  education: Array<{
    question: string;
    importance: "Very Important" | "Important" | "Good to Have";
  }>;
  technical: Array<{
    question: string;
    importance: "Very Important" | "Important" | "Good to Have";
  }>;
  softskill: Array<{
    question: string;
    importance: "Very Important" | "Important" | "Good to Have";
  }>;
  idealCandidateSummary?: string;
  preview: string;
}
