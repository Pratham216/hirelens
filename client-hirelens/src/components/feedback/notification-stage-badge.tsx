import { cn } from "@hirelens/client-utils/cn";
import { getStageBadgeClass } from "@/utils/format/stage";

/** Same colours as the hiring stage dropdown. */
export function StageBadge({ stage }: { stage: string; variant?: "from" | "to" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-1.5 py-0.5 font-medium text-[11px]",
        getStageBadgeClass(stage)
      )}
    >
      {stage}
    </span>
  );
}
