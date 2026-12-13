import { buildMinimalResumeParsedData } from "./build-minimal-resume-parsed-data.util";
import { slimCvGradingForProfile } from "./slim-cv-grading-for-profile.util";

const PROFILE_RESPONSE_KEYS = [
  "_id",
  "jobId",
  "candidateUserId",
  "firstName",
  "middleName",
  "lastName",
  "email",
  "phoneNumber",
  "gender",
  "stage",
  "stageHistory",
  "rejectReason",
  "rejectedReason",
  "yearsOfExperience",
  "monthsOfExperience",
  "currentDesignation",
  "currentEmployer",
  "currentLocation",
  "currentSalary",
  "expectedSalary",
  "experienceDetails",
  "educationalDetails",
  "technicalSkill",
  "skills",
  "resume",
  "attachment",
  "uploadedFiles",
  "screeningQuestions",
  "screeningScore",
  "aiInterviewSummary",
  "aiInterviewDetails",
  "createdAt",
  "updatedAt",
  "isBulkUploadApplication",
  "appliedViaLink",
  "comments",
  "aiInterviewEnabled",
  "aiInterviewPending",
  "aiInterviewPendingLink",
  "aiInterviewLink",
  "aiInterviewReminderCount",
  "aiInterviewReminderLastSentAt",
  "userRecordingUrl",
  "isOpened",
  "sourcedFrom",
  "isImported",
  "salaryParam",
  "jobTitle",
  "company",
  "appliedJobs",
  "actualInterviewEmail",
  "applicationNumber",
  "linkedin",
  "hrEditedFields",
  "hrEditedAt",
  "interviewQuestions",
] as const;

export function shapeCandidateProfileResponse(
  candidateProfile: Record<string, unknown>
): Record<string, unknown> {
  const shaped: Record<string, unknown> = {};

  for (const key of PROFILE_RESPONSE_KEYS) {
    if (candidateProfile[key] !== undefined) {
      shaped[key] = candidateProfile[key];
    }
  }

  const slimGrading = slimCvGradingForProfile(candidateProfile.cvGrading);
  if (slimGrading) {
    shaped.cvGrading = slimGrading;
  }

  const minimalResume = buildMinimalResumeParsedData(
    candidateProfile.resumeParsedData
  );
  if (minimalResume) {
    shaped.resumeParsedData = minimalResume;
  }

  return shaped;
}
