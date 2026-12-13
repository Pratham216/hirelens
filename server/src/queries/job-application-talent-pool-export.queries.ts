import type { TalentPoolQuery } from "@hirelens/contracts/rest-dashboard";
import { splitFilterList } from "./cross-model/search-clauses.queries";
import { resolveTalentPoolRecruiterIds } from "./helpers/talent-pool-recruiters.helper";
import { aggregateJobApplications } from "./job-application.queries";
import {
  buildTalentPoolClassicExportPipeline,
  buildTalentPoolMatchStage,
  resolveFavoriteEmails,
  type TalentPoolClassicExportRow,
} from "./job-application-talent-pool.queries";
import { findTalentJobsByAuthorIds } from "./job-description.queries";

export const CLASSIC_EXPORT_MAX_ROWS = 20_000;

export async function findTalentPoolCandidatesForClassicExport(
  input: TalentPoolQuery & { userId: string; userEmail?: string }
): Promise<TalentPoolClassicExportRow[]> {
  const search = (input.search || "").trim();
  const favoritesOnly = input.favoritesOnly === "true";
  const sourcedByFilter = splitFilterList(input.sourcedBy);
  const { userId } = input;

  const recruiterIds = await resolveTalentPoolRecruiterIds(
    userId,
    input.userEmail
  );
  const allJobs = await findTalentJobsByAuthorIds(recruiterIds);
  if (!allJobs || allJobs.length === 0) {
    return [];
  }

  const sourcedJobs =
    sourcedByFilter.length > 0
      ? allJobs.filter((job) =>
          sourcedByFilter.includes(job.added_by?.toString() || "")
        )
      : allJobs;
  if (sourcedByFilter.length > 0 && sourcedJobs.length === 0) {
    return [];
  }

  const allJobIds = allJobs.map((job) => job._id);
  const sourcedJobIds = sourcedJobs.map((job) => job._id);
  const favoriteEmails = await resolveFavoriteEmails(
    userId,
    input.userEmail,
    favoritesOnly
  );
  if (favoritesOnly && favoriteEmails.length === 0) {
    return [];
  }

  const matchStage = buildTalentPoolMatchStage(
    allJobIds,
    search,
    favoritesOnly,
    favoriteEmails
  );
  const pipeline = buildTalentPoolClassicExportPipeline({
    matchStage,
    sourcedJobIds,
    hasSourcingFilter: sourcedByFilter.length > 0,
    limit: CLASSIC_EXPORT_MAX_ROWS,
  });

  return await aggregateJobApplications<TalentPoolClassicExportRow>(pipeline);
}
