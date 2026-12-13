import { cn } from "@hirelens/client-utils/cn";
import { cva, type VariantProps } from "class-variance-authority";
import { Checkbox } from "./checkbox";
import { ChoiceChip, type choiceChipVariants } from "./choice-chip";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

export type MultiChoiceOption =
  | string
  | { value: string; label?: string; disabled?: boolean };

function normalizeOption(option: MultiChoiceOption): {
  value: string;
  label: string;
  disabled?: boolean;
} {
  if (typeof option === "string") {
    return { value: option, label: option };
  }
  return {
    value: option.value,
    label: option.label ?? option.value,
    disabled: option.disabled,
  };
}

export interface MultiChoiceProps {
  values: string[];
  options: MultiChoiceOption[];
  onToggle: (value: string) => void;
  onRemove?: (value: string) => void;
  placeholder?: string;
  triggerClassName?: string;
  contentClassName?: string;
  chipClassName?: string;
  chipsClassName?: string;
  variant?: "default" | "pill" | "field";
  tone?: "default" | "error";
  chipTone?: VariantProps<typeof choiceChipVariants>["tone"];
  disabled?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  id?: string;
  name?: string;
}

const multiChoiceTriggerVariants = cva(
  "flex min-h-8 w-full cursor-pointer items-center justify-between rounded-md border border-border-strong bg-white px-2 py-1.5 text-xs",
  {
    variants: {
      variant: {
        default: "",
        pill: "min-h-14 rounded-4xl border-2 px-4 py-3.5",
        field: "max-h-48 rounded-md border bg-white py-1 shadow-lg",
      },
      tone: {
        default: "border-border",
        error: "border-danger-500",
      },
    },
    defaultVariants: {
      variant: "default",
      tone: "default",
    },
  }
);

const multiChoiceContentVariants = cva("", {
  variants: {
    variant: {
      default:
        "max-h-48 overflow-y-auto rounded-md border border-border bg-white py-1 shadow-lg",
      pill: "max-h-60 min-w-50 overflow-y-auto rounded-4xl border-2 bg-white p-2 shadow-lg",
      field:
        "max-h-48 overflow-y-auto rounded-md border border-border bg-white py-1 shadow-lg",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

export function MultiChoice({
  values,
  options,
  onToggle,
  onRemove,
  placeholder = "Select multiple options",
  triggerClassName,
  contentClassName,
  chipClassName,
  chipsClassName,
  variant = "default",
  tone = "default",
  chipTone = "default",
  disabled = false,
  open,
  onOpenChange,
  id,
  name,
}: MultiChoiceProps) {
  const selected = Array.isArray(values) ? values : [];
  const handleRemove = onRemove ?? onToggle;
  return (
    <div className="w-full">
      <Popover onOpenChange={onOpenChange} open={open}>
        <PopoverTrigger asChild>
          <button
            className={cn(
              multiChoiceTriggerVariants({ variant, tone }),
              triggerClassName
            )}
            disabled={disabled}
            id={id}
            name={name}
            type="button"
          >
            <span className="flex-1 text-left">
              {selected.length === 0 ? (
                <span className="text-fg-muted italic">{placeholder}</span>
              ) : (
                <span className="text-fg">{selected.length} selected</span>
              )}
            </span>
            <span aria-hidden="true" className="ml-1 text-fg-muted text-xs">
              ▼
            </span>
          </button>
        </PopoverTrigger>
        <PopoverContent
          className={cn(
            multiChoiceContentVariants({ variant }),
            contentClassName
          )}
          sideOffset={5}
        >
          {options.map((item) => {
            const opt = normalizeOption(item);
            const checked = selected.includes(opt.value);
            const optionId =
              id === undefined ? undefined : `${id}-option-${opt.value}`;
            return (
              <label
                className="flex cursor-pointer items-center gap-2 px-3 py-1.5 text-left text-xs hover:bg-surface-muted"
                htmlFor={optionId}
                key={opt.value}
              >
                <Checkbox
                  checked={checked}
                  disabled={disabled || opt.disabled}
                  id={optionId}
                  onCheckedChange={() => onToggle(opt.value)}
                />
                <span className={checked ? "font-semibold text-fg" : "text-fg"}>
                  {opt.label}
                </span>
              </label>
            );
          })}
        </PopoverContent>
      </Popover>
      {selected.length > 0 ? (
        <div className={cn("mt-2 flex flex-wrap gap-1.5", chipsClassName)}>
          {selected.map((val) => (
            <ChoiceChip
              className={chipClassName}
              key={val}
              onRemove={handleRemove}
              tone={chipTone}
              value={val}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
