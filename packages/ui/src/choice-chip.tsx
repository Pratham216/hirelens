import { cn } from "@hirelens/client-utils/cn";
import { cva, type VariantProps } from "class-variance-authority";

export const choiceChipVariants = cva(
  "inline-flex items-center rounded-full bg-brand-300 px-2.5 py-1 font-medium text-black text-xs",
  {
    variants: {
      tone: {
        default: "",
        info: "gap-1 rounded bg-info-100 px-1.5 py-0.5 text-brand-500",
      },
    },
    defaultVariants: {
      tone: "default",
    },
  }
);

export function ChoiceChip({
  value,
  label,
  onRemove,
  className,
  tone = "default",
}: {
  value: string;
  label?: string;
  onRemove: (value: string) => void;
  className?: string;
  tone?: VariantProps<typeof choiceChipVariants>["tone"];
}) {
  return (
    <span className={cn(choiceChipVariants({ tone }), className)}>
      <span>{label ?? value}</span>
      <button
        aria-label={`Remove ${label ?? value}`}
        className="ml-1.5 hover:text-fg"
        onClick={() => onRemove(value)}
        type="button"
      >
        ×
      </button>
    </span>
  );
}
