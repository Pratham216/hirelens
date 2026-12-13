import { Link2 } from "lucide-react";
import { IconButton } from "@/components/primitives/icon-button";
import { useResumeShareLinkMutation } from "@/hooks/mutation/resume-share-link-mutation";

export function ResumeShareLinkButton({
  applicationId,
}: {
  applicationId: string;
}) {
  const shareLink = useResumeShareLinkMutation();
  return (
    <IconButton
      disabled={shareLink.isPending}
      label="Copy resume share link"
      onClick={() => shareLink.mutate(applicationId)}
      size="sm"
      tone="muted"
    >
      <Link2 className="h-5 w-5" />
    </IconButton>
  );
}
