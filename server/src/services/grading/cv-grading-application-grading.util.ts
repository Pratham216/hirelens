import type { CVGradingResponseData } from "../../types/controller-hirelens-onboarding-utils-cv-grading.types";
import { extractParserAboutName } from "../../utils/extract-parser-about-name.util";
import { resolveApplicationCandidateName } from "../../utils/resolve-application-candidate-name.util";
import { resolveApplicationContact } from "../../utils/resolve-application-contact.util";
import { linkedinFromProfileDetails } from "../../utils/resolve-root-linkedin.util";
import { calculateScreeningScore } from "./cv-grading-marks.util";

export const updateApplicationProfile = (
  application: {
    firstName?: string | null;
    lastName?: string | null;
    phoneNumber?: string | null;
    dateOfBirth?: string | null;
  },
  responseData: CVGradingResponseData,
  contentItem?: Record<string, unknown>
): void => {
  const resolvedName = resolveApplicationCandidateName(
    extractParserAboutName(contentItem),
    responseData.profile_details.name
  );
  application.firstName = resolvedName;
  application.lastName = null;

  const resolvedContact = resolveApplicationContact(
    contentItem,
    responseData.profile_details.contact
  );
  application.phoneNumber = resolvedContact;

  if (responseData.profile_details) {
    responseData.profile_details.name = resolvedName ?? undefined;
    responseData.profile_details.contact = resolvedContact ?? undefined;
  }
  application.dateOfBirth = responseData.profile_details.dateOfBirth ?? null;
};

export const updateApplicationCvGrading = (
  application: {
    cvGrading?: unknown;
    currentDesignation?: string | null;
    currentEmployer?: string | null;
    linkedin?: string | null;
    technicalSkill?: string[];
    screeningScore?: number;
  },
  responseData: CVGradingResponseData,
  totalMarks: number
): void => {
  if (Array.isArray(responseData.profile_details?.technical_skill)) {
    // The parser often lists the same skill in different cases ("Redis", "redis").
    const seen = new Set<string>();
    responseData.profile_details.technical_skill =
      responseData.profile_details.technical_skill.filter((skill) => {
        const key = String(skill ?? "")
          .trim()
          .toLowerCase()
          .replace(/\s+/g, " ");
        if (!key || seen.has(key)) {
          return false;
        }
        seen.add(key);
        return true;
      });
  }
  application.cvGrading = responseData as typeof application.cvGrading;
  application.currentDesignation =
    responseData.profile_details?.current_designation || "";
  application.currentEmployer =
    responseData.profile_details?.current_employer || "";

  if (!application.linkedin) {
    const linkedin = linkedinFromProfileDetails(
      responseData.profile_details as Record<string, unknown> | undefined
    );
    if (linkedin) {
      application.linkedin = linkedin;
    }
  }
  application.technicalSkill =
    responseData.profile_details?.technical_skill?.slice(0, 3) || [];

  const { experience, technicalSkills, education, softSkills } = responseData;
  const allRatings = [
    ...experience,
    ...technicalSkills,
    ...education,
    ...softSkills,
  ];

  application.screeningScore = calculateScreeningScore(allRatings, totalMarks);
};
