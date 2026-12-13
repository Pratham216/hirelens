import { cn } from "@hirelens/client-utils/cn";
import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";

const backdropVariants = cva("inset-0 cursor-default border-0", {
  variants: {
    density: {
      transparent: "bg-transparent",
      subtle: "bg-overlay/40",
      standard: "bg-overlay/50",
      deep: "bg-overlay/60",
      abyss: "bg-overlay/70",
    },
    blur: {
      none: "",
      sm: "backdrop-blur-sm",
      md: "backdrop-blur-md",
    },
    position: {
      fixed: "fixed",
      absolute: "absolute",
    },
    animated: {
      true: "transition-opacity duration-300 ease-in-out",
      false: "",
    },
  },
  defaultVariants: {
    density: "standard",
    blur: "none",
    position: "fixed",
    animated: false,
  },
});

export interface BackdropProps
  extends Omit<
      ButtonHTMLAttributes<HTMLButtonElement>,
      "className" | "type" | "onClick" | "onKeyDown" | "children"
    >,
    VariantProps<typeof backdropVariants> {
  label?: string;
  onClose: () => void;
  visible?: boolean;
}

export function Backdrop({
  label = "Close modal",
  density,
  blur,
  position,
  animated,
  visible,
  onClose,
  ...rest
}: BackdropProps) {
  return (
    <button
      {...rest}
      aria-label={label}
      className={cn(
        backdropVariants({ density, blur, position, animated }),
        animated === true && (visible === true ? "opacity-100" : "opacity-0")
      )}
      onClick={onClose}
      onKeyDown={(e) => {
        if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClose();
        }
      }}
      type="button"
    />
  );
}
