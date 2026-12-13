import { Progress } from "@hirelens/ui/progress";
import type React from "react";

type ProgressBarTone = "brand" | "success" | "danger";
type ProgressBarSize = "sm" | "md";

export interface ProgressBarProps {
  value: number;
  max?: number;
  tone?: ProgressBarTone;
  size?: ProgressBarSize;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  max = 100,
  tone = "brand",
  size = "sm",
}) => <Progress max={max} size={size} tone={tone} value={value} />;
