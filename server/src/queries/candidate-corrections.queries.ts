import type {
  OverrideCandidateRatingBody,
  UpdateCandidateDetailsBody,
} from "@hirelens/contracts/rest-onboarding";
import { JobApplication } from "../model/job-application.model";
import { JobDescription } from "../model/job-description.model";
import { calculateScreeningScore } from "../services/grading/cv-grading-marks.util";
import type { GradingItem } from "../types/controller-hirelens-onboarding-utils-cv-grading.types";
import { HttpError } from "../utils/http-error.util";
import { assertCandidateProfileJobOwner } from "./assert-candidate-profile-job-owner.queries";

interface Actor {
  userId: string;
  email?: string;
}

const notFound = () =>
  new HttpError("Candidate not found", 404, "CANDIDATE_NOT_FOUND");

async function loadOwnedApplication(candidateId: string, actor: Actor) {
  const application = await JobApplication.findById(candidateId)
    .lean<Record<string, unknown>>()
    .catch(() => null);
  if (!application) {
    throw notFound();
  }
  try {
    await assertCandidateProfileJobOwner({
      jobId: application.jobId,
      currentUserId: actor.userId,
    });
  } catch {
    // Same answer as a missing record, so ids of other users' candidates leak nothing.
    throw notFound();
  }
  return application;
}

/** The parsed resume is stored either at the root or under `resume`. */
function parsedPrefix(application: Record<string, unknown>): string {
  const parsed = application.resumeParsedData as
    | Record<string, unknown>
    | undefined;
  return parsed && typeof parsed.resume === "object" && parsed.resume
    ? "resumeParsedData.resume"
    : "resumeParsedData";
}

/**
 * Apply HR corrections to the extracted details. Every place the app reads a
 * field from (top-level fields, the AI profile and the parsed resume) is
 * updated, so the correction shows everywhere, and the edit is recorded.
 */
export async function updateCandidateDetails(
  candidateId: string,
  body: UpdateCandidateDetailsBody,
  actor: Actor
): Promise<{ updatedFields: string[] }> {
  const application = await loadOwnedApplication(candidateId, actor);
  const about = `${parsedPrefix(application)}.About`;
  const set: Record<string, unknown> = {};
  const unset: Record<string, ""> = {};
  const fields: string[] = [];

  if (body.name !== undefined) {
    set.firstName = body.name;
    unset.middleName = "";
    unset.lastName = "";
    set["cvGrading.profile_details.name"] = body.name;
    fields.push("name");
  }
  if (body.email !== undefined) {
    set.email = body.email;
    set.emailLower = body.email;
    set["cvGrading.profile_details.email"] = body.email;
    set[`${about}.Email`] = body.email;
    fields.push("email");
  }
  if (body.phone !== undefined) {
    set.phoneNumber = body.phone;
    set["cvGrading.profile_details.contact"] = body.phone;
    set[`${about}.Mobile`] = body.phone ? [body.phone] : [];
    fields.push("phone");
  }
  if (body.linkedin !== undefined) {
    set.linkedin = body.linkedin || null;
    set[`${parsedPrefix(application)}.Weblinks.LinkedIn`] =
      body.linkedin || null;
    fields.push("linkedin");
  }
  if (body.experienceYears !== undefined || body.experienceMonths !== undefined) {
    const years = body.experienceYears ?? Number(application.yearsOfExperience ?? 0);
    const months =
      body.experienceMonths ?? Number(application.monthsOfExperience ?? 0);
    set.yearsOfExperience = years;
    set.monthsOfExperience = months;
    set.experienceMonths = years * 12 + months;
    set[`${about}.TotalWorkExperience`] = { years, month: months };
    fields.push("experience");
  }
  if (body.skills !== undefined) {
    const seen = new Set<string>();
    const skills = body.skills.filter((skill) => {
      const key = skill.trim().toLowerCase().replace(/\s+/g, " ");
      if (!key || seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
    set.technicalSkill = skills;
    set["cvGrading.profile_details.technical_skill"] = skills;
    fields.push("skills");
  }

  const previous = Array.isArray(application.hrEditedFields)
    ? (application.hrEditedFields as string[])
    : [];
  set.hrEditedFields = [...new Set([...previous, ...fields])];
  set.hrEditedAt = new Date();
  set.hrEditedBy = actor.email ?? actor.userId;

  try {
    await JobApplication.updateOne(
      { _id: application._id },
      Object.keys(unset).length ? { $set: set, $unset: unset } : { $set: set },
      { strict: false }
    );
  } catch (error) {
    if ((error as { code?: number }).code === 11_000) {
      throw new HttpError(
        "Another candidate on this job already has that email",
        409,
        "DUPLICATE_EMAIL"
      );
    }
    throw error;
  }
  return { updatedFields: fields };
}

type Category = OverrideCandidateRatingBody["category"];
type Item = GradingItem & {
  skill?: string;
  hr_override?: { original_criteria?: string; by?: string; at?: Date };
};

/**
 * HR overrides the AI rating for one requirement (or resets it). The score is
 * recalculated with the same fixed formula; the AI's original rating is kept.
 */
export async function overrideCandidateRating(
  candidateId: string,
  body: OverrideCandidateRatingBody,
  actor: Actor
): Promise<{ screeningScore: number }> {
  const application = await loadOwnedApplication(candidateId, actor);
  const grading = (application.cvGrading ?? {}) as Partial<
    Record<Category, Item[]>
  >;
  const list = grading[body.category];
  const index = Array.isArray(list)
    ? list.findIndex((item) => item?.skill === body.skill)
    : -1;
  if (!list || index < 0) {
    throw new HttpError("Requirement not found", 404, "REQUIREMENT_NOT_FOUND");
  }

  const item = list[index] as Item;
  const original = item.hr_override?.original_criteria ?? item.criteria;
  if (body.reset || body.criteria === original) {
    item.criteria = original;
    item.hr_override = undefined;
  } else {
    item.criteria = body.criteria;
    item.hr_override = {
      original_criteria: original,
      by: actor.email ?? actor.userId,
      at: new Date(),
    };
  }

  const job = await JobDescription.findById(application.jobId, "total_marks")
    .lean<{ total_marks?: number }>()
    .orFail(notFound);
  const allRatings = [
    ...(grading.experience ?? []),
    ...(grading.technicalSkills ?? []),
    ...(grading.education ?? []),
    ...(grading.softSkills ?? []),
  ] as GradingItem[];
  const screeningScore = calculateScreeningScore(
    allRatings,
    job.total_marks ?? 0
  );

  const path = `cvGrading.${body.category}.${index}`;
  await JobApplication.updateOne(
    { _id: application._id },
    item.hr_override
      ? {
          $set: {
            [`${path}.criteria`]: item.criteria,
            [`${path}.hr_override`]: item.hr_override,
            screeningScore,
          },
        }
      : {
          $set: { [`${path}.criteria`]: item.criteria, screeningScore },
          $unset: { [`${path}.hr_override`]: "" },
        }
  );
  return { screeningScore };
}
