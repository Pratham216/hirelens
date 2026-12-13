import { cn } from "@hirelens/client-utils/cn";
import type React from "react";

interface ErrorMessageProps {
  message: string | null | undefined;
  type?: "error" | "success";
  className?: string;
  id?: string;
}

const ErrorMessage: React.FC<ErrorMessageProps> = ({
  message,
  type = "error",
  className = "",
  id,
}) => {
  if (!message) {
    return null;
  }

  const baseClasses =
    type === "error"
      ? "text-danger-600 text-sm mb-2.5"
      : "text-success-600 text-sm mb-2.5";

  return (
    <p
      aria-live={type === "error" ? "assertive" : "polite"}
      className={cn(baseClasses, className)}
      id={id}
      role={type === "error" ? "alert" : "status"}
    >
      {message}
    </p>
  );
};

export { ErrorMessage };
