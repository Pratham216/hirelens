import { cn } from "@hirelens/client-utils/cn";
import { cva } from "class-variance-authority";
import type { ComponentPropsWithoutRef } from "react";
import { useId } from "react";

const progressTrackVariants = cva(
  "w-full overflow-hidden rounded-full bg-surface-muted",
  {
    variants: {
      size: {
        default: "h-2",
        meter: "h-3",
        sm: "h-1",
        md: "h-1.5",
      },
      shadow: {
        true: "shadow-md",
        false: "shadow-none",
      },
    },
    defaultVariants: {
      size: "default",
      shadow: false,
    },
  }
);

const PROGRESS_FILL_CLASS = {
  brand: "fill-brand-500",
  success: "fill-success-500",
  danger: "fill-danger-500",
  info: "fill-info-600",
  meter: "fill-brand-500",
} as const;

const PROGRESS_GRADIENT_STOPS = {
  transfer: ["stop-brand-400", "stop-brand-800"],
  "upload-success": ["stop-brand-400", "stop-brand-500"],
  "upload-error": ["stop-danger-400", "stop-danger-600"],
  uploading: ["stop-info-400", "stop-info-600"],
} as const;

type ProgressTone =
  | keyof typeof PROGRESS_FILL_CLASS
  | keyof typeof PROGRESS_GRADIENT_STOPS;

export interface ProgressProps extends ComponentPropsWithoutRef<"div"> {
  value?: number;
  max?: number;
  size?: "default" | "meter" | "sm" | "md";
  tone?: ProgressTone;
  pulse?: boolean;
  shadow?: boolean;
}

export function Progress({
  className,
  value = 0,
  max = 100,
  size,
  tone = "brand",
  pulse = false,
  shadow = false,
  ...props
}: ProgressProps) {
  const safeMax = max || 100;
  const safeValue = Math.max(0, Math.min(Number(value) || 0, safeMax));
  const percent = safeMax === 0 ? 0 : (safeValue / safeMax) * 100;
  const gradientStops =
    PROGRESS_GRADIENT_STOPS[tone as keyof typeof PROGRESS_GRADIENT_STOPS];
  const gradientId = useId().replace(/:/g, "");

  return (
    <div
      aria-valuemax={safeMax}
      aria-valuemin={0}
      aria-valuenow={safeValue}
      className={cn(
        progressTrackVariants({ size, shadow }),
        pulse && "animate-pulse",
        className
      )}
      role="progressbar"
      {...props}
    >
      <svg aria-hidden="true" className="block h-full w-full" focusable="false">
        {gradientStops ? (
          <defs>
            <linearGradient id={gradientId} x1="0" x2="1" y1="0" y2="0">
              <stop className={gradientStops[0]} offset="0%" />
              <stop className={gradientStops[1]} offset="100%" />
            </linearGradient>
          </defs>
        ) : null}
        <rect
          className={cn(
            "transition-width",
            !gradientStops &&
              PROGRESS_FILL_CLASS[tone as keyof typeof PROGRESS_FILL_CLASS]
          )}
          fill={gradientStops ? `url(#${gradientId})` : undefined}
          height="100%"
          width={`${percent}%`}
        />
      </svg>
    </div>
  );
}
