import { Check } from "lucide-react";
import type React from "react";
import type { DoneCheckBadgeProps } from "./progress-props";

const DONE_BADGE_VARIANT_CLASSES = {
  default:
    "ml-3 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-success-500",
  elevated:
    "ml-3 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-success-500 text-white shadow-md",
} as const;

export const BackgroundProcessingNotice: React.FC = () => (
  <div className="mt-4 rounded-lg border border-brand-200 bg-brand-50 p-3">
    <p className="text-brand-800 text-sm">
      You can close this window. Processing will continue in the background.
    </p>
  </div>
);

export const DoneCheckBadge: React.FC<DoneCheckBadgeProps> = ({
  variant = "default",
}) => (
  <div className={DONE_BADGE_VARIANT_CLASSES[variant]}>
    <Check className="h-4 w-4 stroke-2 text-white" />
  </div>
);

export const ProcessingPulseDot: React.FC = () => (
  <span className="relative flex h-2.5 w-2.5 shrink-0">
    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-400 opacity-75" />
    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-brand-500" />
  </span>
);
