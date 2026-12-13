import { findFavoritedRecruiterIdsForEmail } from "@queries/engagement-favorites.queries";
import { findAppliedJobsWithJobForFetch } from "@queries/job-application.queries";
import { findJobsForRecruiters } from "@queries/job-description-job-listings.queries";
import { findRecruiterEmailsByIds } from "@queries/user.queries";
import { findUserHrNamesByUserIds } from "@queries/user-hr.queries";
import { formatRecruiterName } from "@utils/format-recruiter-name.util";
import mongoose from "mongoose";
import type { AppliedJob } from "../types/applied-job.type";
import { normalizeEmailLower } from "../utils/normalize-email-lower.util";
import { findOrganisationTeammateUserIds } from "./helpers/organisation-teammates.helper";

interface FetchAppliedJobsParams {
  candidateEmail: string | undefined;
  excludeApplicationId: unknown;
  currentUserId: string;
  currentUserEmail: string | undefined;
}

type AppliedJobRow = Awaited<
  ReturnType<typeof findAppliedJobsWithJobForFetch>
>[number];

function resolveAddedByOwnerId(jobRaw: unknown): string | undefined {
  if (jobRaw === null || jobRaw === undefined) {
    return undefined;
  }
  if (typeof jobRaw === "object" && "added_by" in jobRaw) {
    const addedBy: unknown = jobRaw.added_by;
    if (typeof addedBy === "string") {
      return addedBy;
    }
    if (typeof addedBy === "number") {
      return String(addedBy);
    }
    if (typeof addedBy === "object") {
      if (addedBy === null || addedBy === undefined) {
        return undefined;
      }
      return String(addedBy);
    }
  }
  return undefined;
}

interface AppliedJobContext {
  currentUserId: string;
  nameByUserId: Map<string, string>;
  emailByUserId: Map<string, string>;
  favoritedOwnerIds: Set<string>;
}

interface JobPreview {
  rawId: unknown;
  rawTitle: string;
  ownerId: string;
}

function readJobPreview(jobRaw: unknown): JobPreview {
  let rawId: unknown;
  let rawTitle = "";
  let ownerId = "";
  if (jobRaw === null || jobRaw === undefined) {
    return { rawId: undefined, rawTitle, ownerId };
  }
  if (typeof jobRaw !== "object") {
    return { rawId, rawTitle, ownerId };
  }
  if ("_id" in jobRaw) {
    rawId = jobRaw._id;
  }
  if ("job_title" in jobRaw) {
    const title: unknown = jobRaw.job_title;
    if (typeof title === "string") {
      rawTitle = title;
    }
  }
  ownerId = resolveAddedByOwnerId(jobRaw) ?? "";
  return { rawId, rawTitle, ownerId };
}

function toAppliedJob(app: AppliedJobRow, ctx: AppliedJobContext): AppliedJob {
  const { rawId, rawTitle, ownerId } = readJobPreview(app.jobId);
  const isSelf = ownerId === ctx.currentUserId;
  const jobOwnerLabel = isSelf
    ? "Self"
    : ctx.nameByUserId.get(ownerId) || ctx.emailByUserId.get(ownerId) || "";

  return {
    jobId: rawId,
    jobTitle: rawTitle || "",
    stage: typeof app.stage === "string" ? app.stage : "Sourced",
    jobOwnerLabel,
    jobOwnerUserId: ownerId || undefined,
    ownerFavorited: Boolean(ownerId && ctx.favoritedOwnerIds.has(ownerId)),
  };
}

export const fetchAppliedJobs = async (
  params: FetchAppliedJobsParams
): Promise<AppliedJob[]> => {
  const {
    candidateEmail,
    excludeApplicationId,
    currentUserId,
    currentUserEmail,
  } = params;

  if (!candidateEmail) {
    return [];
  }

  const teammateIds = await findOrganisationTeammateUserIds(currentUserId);
  const recruiterUsers: { _id: mongoose.Types.ObjectId; email?: string }[] =
    await findRecruiterEmailsByIds(teammateIds);

  if (recruiterUsers.length === 0) {
    recruiterUsers.push({
      _id: new mongoose.Types.ObjectId(currentUserId),
      email: currentUserEmail,
    });
  }

  const recruiterUserIds = recruiterUsers.map((user) => user._id);
  const domainJobs = await findJobsForRecruiters(recruiterUserIds);
  const domainJobIds = domainJobs.map((job) => job._id);

  if (domainJobIds.length === 0) {
    return [];
  }

  const otherApplications = await findAppliedJobsWithJobForFetch(
    candidateEmail,
    excludeApplicationId,
    domainJobIds
  );

  const ownerIds = [
    ...new Set(
      otherApplications
        .map((app) => resolveAddedByOwnerId(app.jobId))
        .filter((id): id is string => Boolean(id))
    ),
  ];

  const emailLower = normalizeEmailLower(candidateEmail);
  const [userHrs, favoritedRecruiterIds] = await Promise.all([
    findUserHrNamesByUserIds(ownerIds),
    findFavoritedRecruiterIdsForEmail(ownerIds, emailLower),
  ]);

  const favoritedOwnerIds = new Set(favoritedRecruiterIds);

  const nameByUserId = new Map<string, string>();
  for (const hr of userHrs) {
    const id = hr.userId?.toString();
    if (!id) {
      continue;
    }
    const name = formatRecruiterName(hr);
    if (name) {
      nameByUserId.set(id, name);
    }
  }

  const emailByUserId = new Map(
    recruiterUsers.map((user) => [
      user._id.toString(),
      user.email?.split("@")[0] || "",
    ])
  );

  const ctx: AppliedJobContext = {
    currentUserId,
    nameByUserId,
    emailByUserId,
    favoritedOwnerIds,
  };

  return otherApplications.map((app) => toAppliedJob(app, ctx));
};
