import { cn } from "@hirelens/client-utils/cn";
import { Plus } from "lucide-react";
import type { ButtonHTMLAttributes } from "react";

/** Brand button with a plus icon that spins a quarter turn on hover. */
export function PostJobButton({
  className,
  label = "Post a job",
  size = "md",
  ...props
}: Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
  label?: string;
  size?: "sm" | "md" | "lg";
}) {
  return (
    <button
      className={cn(
        "group inline-flex items-center gap-2 rounded-lg bg-brand-600 font-semibold text-white shadow-sm hover:bg-brand-700 hover:shadow-md",
        size === "sm" && "h-9 px-3.5 text-sm",
        size === "md" && "h-10 px-4 text-sm",
        size === "lg" && "h-12 px-6 text-base",
        className
      )}
      type="button"
      {...props}
    >
      <Plus
        aria-hidden="true"
        className={cn(
          "transition-transform duration-300 ease-out group-hover:rotate-90",
          size === "lg" ? "h-5 w-5" : "h-4 w-4"
        )}
        strokeWidth={2.5}
      />
      <span>{label}</span>
    </button>
  );
}
