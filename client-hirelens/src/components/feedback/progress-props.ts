import type React from "react";

export interface DoneCheckBadgeProps {
  variant?: "default" | "elevated";
}

export interface ProgressBarWithLabelProps {
  progress: number;
  label: string;
  trackSize?: "sm" | "md";
  labelVariant?: "default" | "emphasized";
}

export interface ProgressItemRowProps {
  title: string;
  subtitle?: string;
  progress?: number;
  progressLabel?: string;
  done?: boolean;
  trailing?: React.ReactNode;
}

export interface ProgressListContainerProps {
  children: React.ReactNode;
  layout?: "constrained" | "flex";
}

export interface StatusPillProps {
  children: React.ReactNode;
  showSpinner?: boolean;
  variant?: "default" | "prominent";
}
