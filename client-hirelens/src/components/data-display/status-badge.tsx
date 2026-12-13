import type React from "react";
import { StatusBadge as SharedStatusBadge } from "@/components/primitives/ui-kit";
import { getStageTone } from "@/utils/format/stage";

interface WarningStatusBadgeProps {
  label: string;
}

export const WarningStatusBadge: React.FC<WarningStatusBadgeProps> = ({
  label,
}) => (
  <SharedStatusBadge className="ml-3 shrink-0 px-2.5" tone="warning">
    {label}
  </SharedStatusBadge>
);

interface StageBadgeProps {
  stage: string;
}

export const StageBadge: React.FC<StageBadgeProps> = ({ stage }) => (
  <SharedStatusBadge tone={getStageTone(stage)}>{stage}</SharedStatusBadge>
);
