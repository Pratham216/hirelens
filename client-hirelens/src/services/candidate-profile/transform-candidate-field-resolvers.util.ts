import { normalizeMobileNumbers } from "@hirelens/shared-utils/normalize-mobile-numbers";
import type {
  ApiData,
  ProfileDetails,
} from "@/services/candidate-profile/transform-candidate-data-extractors.util";
import type {
  CandidateData,
  ProfileListCandidate,
} from "@/types/candidate-profile";
import {
  resolveRecentEducationDisplay,
  resolveRecentExperienceDisplay,
} from "@/utils/map/experience";

export function getApplicationNumber(
  allCandidates: ProfileListCandidate[] | null,
  candidateId: string
): string {
  return (
    allCandidates?.find((candidate) => candidate._id === candidateId)
      ?.applicationNumber ?? "N/A"
  );
}

export function getLinkedInLink(data: ApiData): string | undefined {
  const linkedIn = data.resumeParsedData?.resume?.Weblinks?.LinkedIn;
  return linkedIn ?? undefined;
}

export function getMobile(
  data: ApiData,
  profileDetails: ProfileDetails
): string {
  const phones = normalizeMobileNumbers([
    ...(data.resumeParsedData?.resume?.About?.Mobile ?? []),
    profileDetails?.contact,
    data.phoneNumber,
  ]);
  return phones.join(", ");
}

export function getEmail(
  data: ApiData,
  profileDetails: ProfileDetails
): string {
  return (
    data.actualInterviewEmail ??
    data.email ??
    profileDetails?.email ??
    data.resumeParsedData?.resume?.About?.Email ??
    ""
  );
}

export function getAiInterviewSummary(data: ApiData): string | number {
  return data.aiInterviewSummary ?? data.AIInterviewSummary ?? "";
}

export function getAiInterviewDetails(
  data: ApiData
): CandidateData["aiInterviewDetails"] {
  const details = data.aiInterviewDetails ?? data.AIInterviewDetails;
  if (!details) {
    return null;
  }

  return {
    detailedFeedback:
      details.detailedFeedback ?? details.detailed_feedback ?? "",
    overallScore:
      details.overallScore ??
      details.overall_score ??
      details.evaluation?.overall_score ??
      "",
    reportCard:
      details.reportCard ??
      details.report_card ??
      details.evaluation?.report_card,
    finalScore:
      details.finalScore ??
      details.final_score ??
      details.evaluation?.final_score,
  };
}

export function getRejectedReason(data: ApiData): string[] {
  return data.rejectedReason ?? data.rejectReason ?? [];
}

export function getCompany(data: ApiData): string {
  return data.company ?? "Company";
}

export function getJobTitle(data: ApiData): string {
  return data.jobTitle ?? "AI Interview";
}

export function getFormattedExperience(data: ApiData): string | undefined {
  return resolveRecentExperienceDisplay(data.resumeParsedData, {
    employer: data.currentEmployer,
    designation: data.currentDesignation,
    experienceDetails: data.experienceDetails,
  });
}

export function getFormattedEducation(
  data: ApiData,
  profileDetails: ProfileDetails
): string | undefined {
  const degree =
    profileDetails?.educationDegreeAndFieldName ??
    profileDetails?.eduction_degree_and_field_name ??
    profileDetails?.education_degree_and_field_name ??
    "";
  const college = profileDetails?.college ?? "";

  return resolveRecentEducationDisplay(data.resumeParsedData, {
    degree,
    college,
  });
}
