import { cn } from "@hirelens/client-utils/cn";
import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes, LabelHTMLAttributes, ReactNode } from "react";

const fieldVariants = cva("flex flex-col", {
  variants: {
    spacing: {
      tight: "gap-1",
      default: "gap-1.5",
    },
  },
  defaultVariants: {
    spacing: "default",
  },
});

const fieldLabelVariants = cva("font-medium text-fg", {
  variants: {
    size: {
      sm: "text-xs",
      md: "text-sm",
    },
  },
  defaultVariants: {
    size: "md",
  },
});

const fieldHintVariants = cva("text-fg-muted", {
  variants: {
    size: {
      sm: "text-xs",
      md: "text-sm",
    },
  },
  defaultVariants: {
    size: "sm",
  },
});

const fieldErrorVariants = cva("text-danger-600", {
  variants: {
    size: {
      sm: "text-xs",
      md: "text-sm",
    },
  },
  defaultVariants: {
    size: "sm",
  },
});

export interface FieldProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "className">,
    VariantProps<typeof fieldVariants> {
  label?: string;
  hint?: string;
  error?: string | false;
  required?: boolean;
  htmlFor?: string;
  children: ReactNode;
}

interface FieldLabelProps
  extends Omit<LabelHTMLAttributes<HTMLLabelElement>, "className">,
    VariantProps<typeof fieldLabelVariants> {
  required?: boolean;
  children: ReactNode;
}

interface FieldHintProps
  extends Omit<HTMLAttributes<HTMLParagraphElement>, "className">,
    VariantProps<typeof fieldHintVariants> {
  children: ReactNode;
}

interface FieldErrorProps
  extends Omit<HTMLAttributes<HTMLParagraphElement>, "className">,
    VariantProps<typeof fieldErrorVariants> {
  children: ReactNode;
}

function FieldLabel({
  size,
  required = false,
  children,
  htmlFor,
  ...props
}: FieldLabelProps) {
  return (
    <label
      className={cn(fieldLabelVariants({ size }))}
      htmlFor={htmlFor}
      {...props}
    >
      {children}
      {required && <span className="text-danger-600"> *</span>}
    </label>
  );
}

function FieldHint({ size, children, ...props }: FieldHintProps) {
  return (
    <p className={cn(fieldHintVariants({ size }))} {...props}>
      {children}
    </p>
  );
}

function FieldError({ size, children, ...props }: FieldErrorProps) {
  return (
    <p className={cn(fieldErrorVariants({ size }))} role="alert" {...props}>
      {children}
    </p>
  );
}

export function Field({
  spacing,
  label,
  hint,
  error,
  required = false,
  htmlFor,
  children,
  ...props
}: FieldProps) {
  const errorId = error && htmlFor ? `${htmlFor}-error` : undefined;
  const hintId = hint && !error && htmlFor ? `${htmlFor}-hint` : undefined;
  return (
    <div className={cn(fieldVariants({ spacing }))} {...props}>
      {label && (
        <FieldLabel htmlFor={htmlFor} required={required}>
          {label}
        </FieldLabel>
      )}
      {children}
      {!!error && <FieldError id={errorId}>{error}</FieldError>}
      {!error && hint && <FieldHint id={hintId}>{hint}</FieldHint>}
    </div>
  );
}
