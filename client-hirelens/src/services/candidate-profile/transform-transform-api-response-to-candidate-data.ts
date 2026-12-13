import { formatRelativeAppliedDate } from "@hirelens/shared-utils/date-utils";
import { processScreeningQuestions } from "@/services/candidate-profile/process-screening-questions";
import {
  collectAllSkills,
  collectSkillsByPriority,
  getBasicDetails,
  getCvGrading,
  getProfileDetails,
  getScreeningQuestions,
  getTopTechnicalSkills,
  uniqueSkills,
} from "@/services/candidate-profile/transform-candidate-data-extractors.util";
import {
  getAiInterviewDetails,
  getAiInterviewSummary,
  getApplicationNumber,
  getCompany,
  getEmail,
  getFormattedEducation,
  getFormattedExperience,
  getJobTitle,
  getLinkedInLink,
  getMobile,
  getRejectedReason,
} from "@/services/candidate-profile/transform-candidate-field-resolvers.util";
import type {
  ApiResponse,
  CandidateData,
  ProfileListCandidate,
  UploadedFile,
} from "@/types/candidate-profile";

const EMPTY_UPLOADED_FILES: UploadedFile[] = [];

const transformApiResponseToCandidateData = (
  apiResponse: ApiResponse,
  allCandidates: ProfileListCandidate[] | null,
  candidateId: string
): CandidateData => {
  const data = apiResponse.data;

  const applicationNumber =
    apiResponse.data.applicationNumber ??
    getApplicationNumber(allCandidates, candidateId);
  const cvGrading = getCvGrading(data);
  const profileDetails = getProfileDetails(cvGrading);
  const allSkills = collectAllSkills(cvGrading);
  const groupedSkills = collectSkillsByPriority(allSkills);
  const linkedInLink = getLinkedInLink(data);
  const mobile = getMobile(data, profileDetails);
  const email = getEmail(data, profileDetails);
  const aiInterviewSummary = getAiInterviewSummary(data);
  const aiInterviewDetails = getAiInterviewDetails(data);
  const formattedExperience = getFormattedExperience(data);
  const formattedEducation = getFormattedEducation(data, profileDetails);

  const basic = getBasicDetails(data);
  const screening = getScreeningQuestions(data);

  const result = {
    ...basic,
    jobId: data.jobId,
    rejectReason: getRejectedReason(data),
    interviewRanking: data.interviewRanking,
    email,
    mobile,
    summary: profileDetails?.summary || "",
    skills: getTopTechnicalSkills(profileDetails),
    extractedSkills: uniqueSkills(
      profileDetails?.technical_skill ??
        (data as { technicalSkill?: string[] }).technicalSkill ??
        []
    ),
    hrEditedFields: (data as { hrEditedFields?: string[] }).hrEditedFields,
    interviewQuestions: (
      data as { interviewQuestions?: CandidateData["interviewQuestions"] }
    ).interviewQuestions,
    aiInterviewSummary,
    aiInterviewDetails,
    applyOn: data.createdAt
      ? formatRelativeAppliedDate(data.createdAt, "suffixed")
      : "",
    isBulkUploadApplication: data.isBulkUploadApplication,
    applicationNumber,
    jobApplicationId: candidateId,
    experience: groupedSkills.mustHave,
    technical: groupedSkills.important,
    softSkills: groupedSkills.goodToHave,
    aiInterviewEnabled: data.aiInterviewEnabled,
    aiInterviewPending: data.aiInterviewPending,
    aiInterviewLink: data.aiInterviewLink || undefined,
    aiInterviewReminderCount: data.aiInterviewReminderCount || 0,
    aiInterviewReminderLastSentAt:
      data.aiInterviewReminderLastSentAt || undefined,
    company: getCompany(data),
    jobTitle: getJobTitle(data),
    appliedViaLink: data.appliedViaLink,
    education: {
      exceeds: [],
      meets: [],
      notMeet: [],
    },
    formattedExperience,
    formattedEducation,
    screening,
    resume: data.resume,
    uploadedFiles: data.uploadedFiles ?? EMPTY_UPLOADED_FILES,
    comments: data.comments || [],
    linkedInLink,
    salaryParam: data.salaryParam,
    stageHistory: data.stageHistory || [],
    sourcedFrom: data.sourcedFrom,
    isImported: data.isImported,
    appliedJobs: data.appliedJobs,
    resumeParsedData: data.resumeParsedData,
  };

  return result;
};

export const adaptCandidateProfileResponse = (
  apiResponse: ApiResponse,
  allCandidates: ProfileListCandidate[] | null,
  candidateId: string
): CandidateData => {
  const data = transformApiResponseToCandidateData(
    apiResponse,
    allCandidates,
    candidateId
  );

  if (apiResponse.data?.screeningQuestions) {
    data.screening = processScreeningQuestions(
      apiResponse.data.screeningQuestions
    );
  }

  data.aiInterviewEnabled = apiResponse.data?.aiInterviewEnabled === true;

  return data;
};
