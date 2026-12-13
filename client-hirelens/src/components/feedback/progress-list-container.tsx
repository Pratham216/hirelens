import type React from "react";
import type { ProgressListContainerProps } from "./progress-props";

const LIST_LAYOUT_CLASSES = {
  constrained: "max-h-screen overflow-y-auto px-7 pb-2",
  flex: "min-h-0 flex-1 overflow-y-auto px-7 pb-2",
} as const;

export const ProgressListContainer: React.FC<ProgressListContainerProps> = ({
  children,
  layout = "constrained",
}) => <div className={LIST_LAYOUT_CLASSES[layout]}>{children}</div>;
