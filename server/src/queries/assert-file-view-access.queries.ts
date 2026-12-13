import { StatusCodes } from "../constants/status-codes";
import { JobApplication } from "../model/job-application.model";
import { JobDescription } from "../model/job-description.model";
import { HttpError } from "../utils/http-error.util";
import { assertCandidateProfileJobOwner } from "./assert-candidate-profile-job-owner.queries";

const escapeRegex = (value: string): string =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** The stored object's file name: the last path segment of its URL. */
function fileKeyOf(fileUrl: string): string | null {
  if (!URL.canParse(fileUrl)) {
    return null;
  }
  const last = new URL(fileUrl).pathname.split("/").filter(Boolean).pop();
  if (!last) {
    return null;
  }
  try {
    return decodeURIComponent(last);
  } catch {
    return last;
  }
}

const notFound = () =>
  new HttpError("File not found", StatusCodes.NOT_FOUND, "FILE_NOT_FOUND");

/**
 * Only lets a user view a stored file that belongs to their own data: a
 * resume or attachment of a candidate on a job they can access, or the JD
 * file of a job they created. Anything else looks like "not found".
 */
export async function assertCanViewFile(
  fileUrl: string,
  currentUserId: string
): Promise<void> {
  const key = fileKeyOf(fileUrl);
  if (!key) {
    throw notFound();
  }
  // Match the stored URL whether the key is stored raw or URL-encoded.
  const keyPattern = new RegExp(
    `/(${escapeRegex(key)}|${escapeRegex(encodeURIComponent(key))})$`
  );

  const application = await JobApplication.findOne(
    {
      $or: [
        { resume: keyPattern },
        { attachment: keyPattern },
        { "uploadedFiles.url": keyPattern },
      ],
    },
    { jobId: 1 }
  ).lean();
  if (application) {
    try {
      await assertCandidateProfileJobOwner({
        jobId: application.jobId,
        currentUserId,
      });
      return;
    } catch {
      throw notFound();
    }
  }

  const ownJob = await JobDescription.exists({
    job_descp_file: keyPattern,
    added_by: currentUserId,
  });
  if (ownJob) {
    return;
  }
  throw notFound();
}
