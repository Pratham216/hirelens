import type { JobDescription, JobDetailData } from "@/types/dashboard";
import type { JDFormState } from "@/types/jd-upload";
import type { CriteriaState, ResponsePoints } from "@/types/job";
import type { JobDetailsHydrationMode } from "@/utils/map/jd-transforms-job";
import { normalizeJobDetailData } from "@/utils/map/job-adapters";
import {
  buildJdFormState,
} from "@/utils/map/populate-forms";
import { buildJobSummaryPoints } from "@/utils/map/populate-summary";
import { createDummyFile } from "@/utils/validate/file";
import {
  buildJdGradingStoreState,
  type JdGradingStoreState,
} from "./grading-store";

function buildCriteriaState(jobDetail: JobDetailData): CriteriaState {
  const jobDescription = jobDetail.jobData.job_description || "";
  const jobTitle = jobDetail.jobData.job_title || "";

  const findShortFormFromJdGrading = (
    question: string,
    category: "experience" | "technical" | "education" | "softskill"
  ): string | undefined => {
    if (!jobDetail.jdGrading) {
      return undefined;
    }

    let jdGradingCategoryKey: keyof typeof jobDetail.jdGrading;
    if (category === "technical") {
      jdGradingCategoryKey = "technicalSkills";
    } else if (category === "softskill") {
      jdGradingCategoryKey = "softSkills";
    } else {
      jdGradingCategoryKey = category as keyof typeof jobDetail.jdGrading;
    }

    const jdGradingCategory =
      jobDetail.jdGrading[
        jdGradingCategoryKey as keyof typeof jobDetail.jdGrading
      ];

    if (!Array.isArray(jdGradingCategory)) {
      return undefined;
    }

    const normalizedQuestion = question.trim().toLowerCase();
    const matchingItem = jdGradingCategory.find(
      (item) =>
        item.skill?.trim().toLowerCase() === normalizedQuestion &&
        item.shortFormOfSkill &&
        item.shortFormOfSkill.trim() !== "" &&
        item.shortFormOfSkill.trim().toLowerCase() !== normalizedQuestion
    );

    return matchingItem?.shortFormOfSkill;
  };

  const toCriteriaItem = (
    item: {
      question: string;
      importance: string;
      shortFormOfSkill?: string;
    },
    category: "experience" | "technical" | "education" | "softskill"
  ) => {
    const shortFormFromJdGrading = findShortFormFromJdGrading(
      item.question,
      category
    );

    let shortFormOfSkill: string;
    if (
      shortFormFromJdGrading &&
      shortFormFromJdGrading.trim().toLowerCase() !==
        item.question.trim().toLowerCase()
    ) {
      shortFormOfSkill = shortFormFromJdGrading;
    } else if (
      item.shortFormOfSkill &&
      item.shortFormOfSkill.trim() !== "" &&
      item.shortFormOfSkill.trim().toLowerCase() !==
        item.question.trim().toLowerCase()
    ) {
      shortFormOfSkill = item.shortFormOfSkill;
    } else {
      shortFormOfSkill = item.question || "";
    }

    return {
      question: item.question || "",
      importance: item.importance || "",
      shortFormOfSkill,
    };
  };

  const mapCategory = (
    category: "experience" | "technical" | "education" | "softskill"
  ) =>
    (jobDetail.screeningCriteriaData[category] || []).map((item) =>
      toCriteriaItem(item, category)
    );

  return {
    experience: mapCategory("experience"),
    education: mapCategory("education"),
    technical: mapCategory("technical"),
    softskill: mapCategory("softskill"),
    preview: jobDescription,
    jobTitle,
    jobDescriptionHTML: jobDescription,
  };
}

interface PopulateStores {
  setJdState: (
    state: JDFormState | ((prev: JDFormState) => JDFormState)
  ) => void;
  setCriteriaState: (
    state: CriteriaState | ((prev: CriteriaState) => CriteriaState)
  ) => void;
  setJdGrading: (
    grading:
      | JdGradingStoreState
      | ((prev: JdGradingStoreState) => JdGradingStoreState)
  ) => void;
  setResponsePoints: (points: ResponsePoints | null) => void;
  previousJdState: JDFormState;
  previousCriteriaState: CriteriaState;
  previousJdGrading: JdGradingStoreState;
  previousResponsePoints: ResponsePoints | null;
}

export interface PopulateStoresOptions {
  mode?: JobDetailsHydrationMode;
  stores: PopulateStores;
}

export const populateStoresFromJobDetail = (
  jobDetail: JobDetailData | JobDescription,
  options: PopulateStoresOptions
): (() => void) => {
  const mode = options.mode ?? "preview";
  const normalized = normalizeJobDetailData(jobDetail);
  const {
    setJdState,
    setCriteriaState,
    setJdGrading,
    setResponsePoints,
    previousJdState,
    previousCriteriaState,
    previousJdGrading,
    previousResponsePoints,
  } = options.stores;

  const dummyFile = createDummyFile(
    normalized.jobData.job_description || "",
    mode === "duplicate"
      ? "duplicate-job-description.txt"
      : "preview-job-description.txt"
  );
  setJdState(buildJdFormState(normalized, dummyFile));
  setCriteriaState(buildCriteriaState(normalized));
  setJdGrading(buildJdGradingStoreState(normalized));
  setResponsePoints(
    mode === "duplicate" ? null : buildJobSummaryPoints(normalized)
  );

  return () => {
    setJdState(previousJdState);
    setCriteriaState(previousCriteriaState);
    setJdGrading(previousJdGrading);
    setResponsePoints(previousResponsePoints);
  };
};
