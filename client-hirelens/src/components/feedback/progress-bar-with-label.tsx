import type React from "react";
import { ProgressBar } from "../primitives/progress-bar";
import type { ProgressBarWithLabelProps } from "./progress-props";

const BAR_LABEL_VARIANT_CLASSES = {
  default: "mt-1 text-fg-muted text-xs",
  emphasized: "mt-1.5 font-medium text-xs text-fg-muted",
} as const;

export const ProgressBarWithLabel: React.FC<ProgressBarWithLabelProps> = ({
  progress,
  label,
  trackSize = "sm",
  labelVariant = "default",
}) => (
  <div>
    <ProgressBar max={100} size={trackSize} tone="brand" value={progress} />
    <p className={BAR_LABEL_VARIANT_CLASSES[labelVariant]}>{label}</p>
  </div>
);
