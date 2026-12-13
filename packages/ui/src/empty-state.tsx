import { cn } from "@hirelens/client-utils/cn";
import { cva, type VariantProps } from "class-variance-authority";
import type { ReactNode } from "react";

const emptyStateVariants = cva(
  "flex flex-col items-center justify-center px-6 py-12 text-center",
  {
    variants: {
      variant: {
        default:
          "rounded-xl border border-border border-dashed bg-surface-muted",

        bare: "border-0 bg-transparent",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export function EmptyState({
  title,
  description,
  action,
  icon,
  variant,
  className,
}: {
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  icon?: ReactNode;
  variant?: VariantProps<typeof emptyStateVariants>["variant"];
  className?: string;
}) {
  return (
    <div className={cn(emptyStateVariants({ variant }), className)}>
      {icon ? <div className="mb-4">{icon}</div> : null}
      <h3 className="font-semibold text-fg text-lg">{title}</h3>
      {description ? (
        <div className="mt-2 max-w-md text-fg-muted text-sm">{description}</div>
      ) : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
