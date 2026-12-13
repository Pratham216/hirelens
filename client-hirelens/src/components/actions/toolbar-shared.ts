import type React from "react";

export interface ToolbarButtonProps {
  title: string;
  onClick: () => void;
  type?: "button";
  disabled?: boolean;
  isActive?: boolean;
  children: React.ReactNode;
}
