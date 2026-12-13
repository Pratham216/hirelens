import { cva } from "class-variance-authority";

export const dropdownMenuArrowVariants = cva("fill-surface-muted", {
  variants: {
    tone: {
      default: "",
      white: "fill-white",
    },
  },
  defaultVariants: {
    tone: "default",
  },
});

export const dropdownMenuIndicatorVariants = cva("", {
  variants: {
    tone: {
      default: "",
      brand: "h-2 w-2 rounded-full bg-brand-500",
    },
  },
  defaultVariants: {
    tone: "default",
  },
});

export const dropdownMenuContentVariants = cva(
  "z-50 min-w-40 overflow-hidden rounded-xl border border-border bg-surface p-1 text-fg shadow-md outline-none",
  {
    variants: {
      variant: {
        default: "",
        card: "min-w-50 rounded-3xl bg-surface p-3 shadow-lg",
        profile:
          "min-w-50 rounded-3xl border-border-strong bg-white p-3 text-black shadow-lg",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export const dropdownMenuSeparatorVariants = cva("my-1 h-px bg-border", {
  variants: {
    tone: {
      default: "",
      muted: "bg-surface-muted",
    },
  },
  defaultVariants: {
    tone: "default",
  },
});

export const dropdownMenuItemVariants = cva(
  "relative flex cursor-default select-none items-center rounded-md px-2 py-1.5 text-sm outline-none transition-colors focus:bg-surface-muted focus:text-fg data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
  {
    variants: {
      variant: {
        default: "",
        success:
          "rounded border border-success-500/30 bg-success-500/10 px-3 py-2 font-medium text-success-600 hover:bg-success-500/10 focus:bg-success-500/10",
        destructive:
          "text-danger-600 focus:text-danger-600 data-[highlighted]:text-danger-600",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export const dropdownMenuCheckboxItemVariants = cva(
  "relative flex cursor-default select-none items-center rounded-md px-2 py-1.5 pl-2 text-sm outline-none transition-colors focus:bg-surface-muted focus:text-fg data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[state=checked]:[&>span:first-child]:border-brand-500 data-[state=checked]:[&>span:first-child]:bg-brand-500",
  {
    variants: {
      variant: {
        default: "",
        spacious:
          "w-full cursor-pointer gap-2 p-2 text-fg duration-150 hover:bg-surface-muted focus:bg-surface-muted focus:text-fg data-[highlighted]:bg-surface-muted data-[state=checked]:bg-transparent data-[highlighted]:text-fg data-[state=checked]:text-fg",
        row: "cursor-pointer px-3 py-2 text-fg",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);
