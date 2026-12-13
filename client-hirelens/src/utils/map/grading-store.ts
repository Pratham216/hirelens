import type { JobDetailData } from "@/types/dashboard";
export interface JdGradingStoreState {
  experience: Array<{
    skill: string;
    priority: "Very Important" | "Important" | "Good to Have";
    rating: number;
    shortFormOfSkill: string;
  }>;
  technicalSkills: Array<{
    skill: string;
    priority: "Very Important" | "Important" | "Good to Have";
    rating: number;
    shortFormOfSkill: string;
  }>;
  education: Array<{
    skill: string;
    priority: "Very Important" | "Important" | "Good to Have";
    rating: number;
    shortFormOfSkill: string;
  }>;
  softSkills: Array<{
    skill: string;
    priority: "Very Important" | "Important" | "Good to Have";
    rating: number;
    shortFormOfSkill: string;
  }>;
  idealCandidateSummary: string;
}

const mapImportanceToPriority = (
  importance: string
): "Very Important" | "Important" | "Good to Have" => {
  const lowerImportance = importance.toLowerCase();
  if (
    lowerImportance.includes("very important") ||
    lowerImportance.includes("critical")
  ) {
    return "Very Important";
  }
  if (
    lowerImportance.includes("important") ||
    lowerImportance.includes("essential")
  ) {
    return "Important";
  }
  return "Good to Have";
};

export function buildJdGradingStoreState(
  jobDetail: JobDetailData
): JdGradingStoreState {
  const findMatchingJdGradingItem = (
    question: string,
    category: "experience" | "technicalSkills" | "education" | "softSkills"
  ): {
    shortFormOfSkill?: string;
    priority?: "Very Important" | "Important" | "Good to Have";
    rating?: number;
  } | null => {
    if (!jobDetail.jdGrading) {
      return null;
    }

    const jdGradingCategory = jobDetail.jdGrading[category];
    if (!Array.isArray(jdGradingCategory)) {
      return null;
    }

    const normalizedQuestion = question.trim().toLowerCase();
    const matchingItem = jdGradingCategory.find(
      (item) => item.skill?.trim().toLowerCase() === normalizedQuestion
    );

    if (matchingItem) {
      return {
        shortFormOfSkill: matchingItem.shortFormOfSkill,
        priority: matchingItem.priority,
        rating: matchingItem.rating,
      };
    }

    return null;
  };

  const toItem = (
    item: {
      question: string;
      importance: string;
      shortFormOfSkill?: string;
    },
    category: "experience" | "technicalSkills" | "education" | "softSkills"
  ) => {
    const jdGradingMatch = findMatchingJdGradingItem(item.question, category);

    let shortFormOfSkill = "";
    if (
      jdGradingMatch?.shortFormOfSkill &&
      jdGradingMatch.shortFormOfSkill.trim() !== "" &&
      jdGradingMatch.shortFormOfSkill.trim().toLowerCase() !==
        item.question.trim().toLowerCase()
    ) {
      shortFormOfSkill = jdGradingMatch.shortFormOfSkill;
    } else if (
      item.shortFormOfSkill &&
      item.shortFormOfSkill.trim() !== "" &&
      item.shortFormOfSkill.trim().toLowerCase() !==
        item.question.trim().toLowerCase()
    ) {
      shortFormOfSkill = item.shortFormOfSkill;
    }

    const priority =
      jdGradingMatch?.priority ||
      mapImportanceToPriority(item.importance || "");

    return {
      skill: item.question || "",
      priority,
      rating: jdGradingMatch?.rating || 0,
      shortFormOfSkill,
    };
  };

  return {
    experience: (jobDetail.screeningCriteriaData.experience || []).map((item) =>
      toItem(item, "experience")
    ),
    technicalSkills: (jobDetail.screeningCriteriaData.technical || []).map(
      (item) => toItem(item, "technicalSkills")
    ),
    education: (jobDetail.screeningCriteriaData.education || []).map((item) =>
      toItem(item, "education")
    ),
    softSkills: (jobDetail.screeningCriteriaData.softskill || []).map((item) =>
      toItem(item, "softSkills")
    ),
    idealCandidateSummary:
      jobDetail.screeningCriteriaData.idealCandidateSummary || "",
  };
}
