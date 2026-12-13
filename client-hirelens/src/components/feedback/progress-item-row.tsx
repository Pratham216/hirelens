import type React from "react";
import { DoneCheckBadge } from "./progress-badges";
import { ProgressBarWithLabel } from "./progress-bar-with-label";
import type { ProgressItemRowProps } from "./progress-props";

const ITEM_ROW_CONTAINER_CLASS =
  "my-1.5 flex items-center justify-between rounded-xl border border-border bg-white px-4 py-3 shadow-sm";

export const ProgressItemRow: React.FC<ProgressItemRowProps> = ({
  title,
  subtitle,
  progress = 0,
  progressLabel,
  done = false,
  trailing,
}) => (
  <div className={ITEM_ROW_CONTAINER_CLASS}>
    <div className="flex-1">
      <p className="font-medium text-fg text-sm" title={title}>
        {title}
      </p>
      {subtitle ? (
        <p className="mt-0.5 text-fg-muted text-xs">{subtitle}</p>
      ) : null}
      {!done && progressLabel ? (
        <div className="mt-2">
          <ProgressBarWithLabel label={progressLabel} progress={progress} />
        </div>
      ) : null}
    </div>
    {done ? <DoneCheckBadge /> : trailing}
  </div>
);
