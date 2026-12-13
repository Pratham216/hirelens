import { saveDocument } from "@queries/cross-model/transactions.queries";
import {
  findJobApplicationByEmailLower,
  findJobApplicationDocById,
} from "@queries/job-application.queries";
import type {
  CVGradingResponseData,
  JobAppDoc,
} from "../../types/controller-hirelens-onboarding-utils-cv-grading.types";
import { extractParserAboutName } from "../../utils/extract-parser-about-name.util";
import { isDuplicateKeyError } from "../../utils/is-duplicate-key-error.util";
import { normalizeEmailLower } from "../../utils/normalize-email-lower.util";
import { resolveApplicationCandidateName } from "../../utils/resolve-application-candidate-name.util";
import { resolveApplicationContact } from "../../utils/resolve-application-contact.util";
import { resolveExperienceMonths } from "../../utils/resolve-experience-months.util";
import { toExperienceResumeData } from "../../utils/resolve-parsed-resume-fields.util";
import { linkedinFromProfileDetails } from "../../utils/resolve-root-linkedin.util";
import { firstLinkedinFromContent } from "./cv-grading-application-narrowing.util";

type BulkApplicationDoc = NonNullable<
  Awaited<ReturnType<typeof findJobApplicationDocById>>
>;

interface BulkResumeAbout {
  Name?: string | null;
  Mobile?: string[];
  TotalWorkExperience?: { years?: number; month?: number };
}

interface BulkApplicationIdentity {
  resolvedName: string | null;
  resolvedContact: string | null;
}

export const updateBulkApplicationData = async (
  application: JobAppDoc,
  responseData: CVGradingResponseData,
  contentItem: Record<string, unknown>
): Promise<void> => {
  const localApplication = await findJobApplicationDocById(application._id);
  if (!localApplication) {
    return;
  }

  const identity = await applyIdentityFields(
    localApplication,
    responseData,
    contentItem
  );
  applyProfileFields(localApplication, responseData, contentItem);

  const resumeData = contentItem?.resume as
    | {
        About?: BulkResumeAbout;
      }
    | undefined;
  applyExperienceFields(localApplication, contentItem, resumeData, identity);

  await saveApplicationPreservingEmail(localApplication);
};

const saveApplicationPreservingEmail = async (
  localApplication: BulkApplicationDoc
): Promise<void> => {
  const previousEmail = localApplication.email;
  const previousEmailLower = localApplication.emailLower;
  try {
    await saveDocument(localApplication);
  } catch (error) {
    if (!isDuplicateKeyError(error)) {
      return Promise.reject(error);
    }
    localApplication.email = previousEmail;
    localApplication.emailLower = previousEmailLower;
    await saveDocument(localApplication);
  }
};

const applyIdentityFields = async (
  localApplication: BulkApplicationDoc,
  responseData: CVGradingResponseData,
  contentItem: Record<string, unknown>
): Promise<BulkApplicationIdentity> => {
  const resolvedName = resolveApplicationCandidateName(
    extractParserAboutName(contentItem),
    responseData.profile_details.name
  );
  const resolvedContact = resolveApplicationContact(
    contentItem,
    responseData.profile_details.contact
  );
  localApplication.firstName = resolvedName;
  localApplication.lastName = null;
  localApplication.phoneNumber = resolvedContact;

  if (responseData.profile_details) {
    responseData.profile_details.name = resolvedName ?? undefined;
    responseData.profile_details.contact = resolvedContact ?? undefined;
  }

  const extractedEmail = responseData.profile_details.email;
  if (extractedEmail) {
    const normalized = normalizeEmailLower(extractedEmail);
    const emailTaken =
      normalized.length > 0 &&
      (await findJobApplicationByEmailLower(
        localApplication.jobId,
        extractedEmail,
        normalized,
        localApplication._id
      ));
    if (!emailTaken) {
      localApplication.email = extractedEmail;

      localApplication.emailLower = normalized || undefined;
    }
  }
  return { resolvedName, resolvedContact };
};

const applyProfileFields = (
  localApplication: BulkApplicationDoc,
  responseData: CVGradingResponseData,
  contentItem: Record<string, unknown>
): void => {
  if (!localApplication.gender) {
    const parsedGender = (
      contentItem as {
        resume?: { About?: { Gender?: unknown } };
      }
    )?.resume?.About?.Gender;
    if (
      parsedGender === "Male" ||
      parsedGender === "Female" ||
      parsedGender === "Other" ||
      parsedGender === "Others"
    ) {
      localApplication.gender = parsedGender;
    }
  }

  if (!localApplication.linkedin) {
    const linkedin =
      firstLinkedinFromContent(contentItem) ||
      linkedinFromProfileDetails(
        responseData.profile_details as Record<string, unknown> | undefined
      );
    if (linkedin) {
      localApplication.linkedin = linkedin;
    }
  }
};

const applyExperienceFields = (
  localApplication: BulkApplicationDoc,
  contentItem: Record<string, unknown>,
  resumeData:
    | {
        About?: BulkResumeAbout;
      }
    | undefined,
  identity: BulkApplicationIdentity
): void => {
  const totalExp = resumeData?.About?.TotalWorkExperience;
  if (totalExp) {
    localApplication.yearsOfExperience = totalExp.years;
    localApplication.monthsOfExperience = totalExp.month;
  }

  if (
    localApplication.experienceMonths === null ||
    localApplication.experienceMonths === undefined
  ) {
    const months = resolveExperienceMonths({
      yearsOfExperience: localApplication.yearsOfExperience,
      monthsOfExperience: localApplication.monthsOfExperience,
      resumeParsedData: toExperienceResumeData(contentItem),
      screeningQuestions: localApplication.screeningQuestions ?? undefined,
    });
    if (months !== null) {
      localApplication.experienceMonths = months;
    }
  }

  if (resumeData?.About) {
    if (identity.resolvedName) {
      resumeData.About.Name = identity.resolvedName;
    }
    if (identity.resolvedContact) {
      resumeData.About.Mobile = identity.resolvedContact.split(", ");
    }
  }
};
