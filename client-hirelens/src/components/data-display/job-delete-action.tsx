import { useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ConfirmAction } from "@/components/primitives/confirm-action";
import { paths } from "@/routes/route-paths";
import { deleteJob } from "@/services/jobs/delete-job.service";
import { notify } from "@/services/notify";

export function JobDeleteAction({
  jobId,
  jobTitle,
}: {
  jobId: string;
  jobTitle?: string;
}) {
  const [open, setOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const onConfirm = async () => {
    setIsDeleting(true);
    try {
      await deleteJob(jobId);
      await queryClient.invalidateQueries();
      notify.success("Job deleted");
      setOpen(false);
      navigate(paths.jobs(), { replace: true });
    } catch {
      notify.error("Couldn't delete the job. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <button
        className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-white px-3.5 py-2 font-medium text-fg-muted text-sm hover:border-danger-200 hover:bg-danger-50 hover:text-danger-600"
        onClick={() => setOpen(true)}
        type="button"
      >
        <Trash2 aria-hidden="true" className="h-4 w-4" />
        Delete job
      </button>
      <ConfirmAction
        cancelText="Cancel"
        confirmText="Delete job"
        description={`This permanently deletes ${jobTitle ? `"${jobTitle}"` : "this job"} and all of its candidates, resumes data and evaluations. This can't be undone. To keep the data, close the job instead.`}
        isLoading={isDeleting}
        onConfirm={onConfirm}
        onOpenChange={(next) => {
          if (!(next || isDeleting)) {
            setOpen(false);
          }
        }}
        open={open}
        showClose
        title="Delete this job?"
        tone="danger"
      />
    </>
  );
}
