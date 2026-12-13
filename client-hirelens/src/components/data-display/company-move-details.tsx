import type { MovePreview } from "@/types/admin";

export function CompanyMoveDetails({
  preview,
  hasUnmappedCompany,
}: {
  preview: MovePreview;
  hasUnmappedCompany: boolean;
}) {
  return (
    <>
      {preview.role === "client" && (
        <p>
          Client company:{" "}
          {preview.clientCompany?.profileName ||
            "No unique matching company in the destination"}
          .
        </p>
      )}
      {preview.jobs.map((job) => (
        <p key={job._id}>
          {job.job_title || job._id}:{" "}
          {job.company?.profileName ||
            "No unique matching company in the destination"}
        </p>
      ))}
      {hasUnmappedCompany && (
        <p>
          Move unavailable until every company has a unique matching profile in
          the destination.
        </p>
      )}
    </>
  );
}
