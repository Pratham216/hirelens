import type React from "react";

export interface BriefcaseIconProps {
  width?: number;
  height?: number;
  className?: string;
}

export const BriefcaseIcon: React.FC<BriefcaseIconProps> = ({
  width = 20,
  height = 20,
  className,
}) => (
  <svg
    className={className}
    fill="none"
    height={height}
    stroke="currentColor"
    viewBox="0 0 24 24"
    width={width}
    xmlns="http://www.w3.org/2000/svg"
  >
    <title>Briefcase Icon</title>
    <path
      d="M20 7H4C2.89543 7 2 7.89543 2 9V19C2 20.1046 2.89543 21 4 21H20C21.1046 21 22 20.1046 22 19V9C22 7.89543 21.1046 7 20 7Z"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
    />
    <path
      d="M16 21V5C16 3.89543 15.1046 3 14 3H10C8.89543 3 8 3.89543 8 5V21"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
    />
  </svg>
);

export interface CalendarIconProps {
  width?: number;
  height?: number;
}

export const CalendarIcon: React.FC<CalendarIconProps> = ({
  width = 20,
  height = 20,
}) => (
  <svg
    fill="none"
    height={height}
    stroke="currentColor"
    viewBox="0 0 24 24"
    width={width}
    xmlns="http://www.w3.org/2000/svg"
  >
    <title>Calendar Icon</title>
    <path
      d="M5 3V5M19 3V5M3 9H21M5 19H19C20.1046 19 21 18.1046 21 17V7C21 5.89543 20.1046 5 19 5H5C3.89543 5 3 5.89543 3 7V17C3 18.1046 3.89543 19 5 19Z"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
    />
  </svg>
);

