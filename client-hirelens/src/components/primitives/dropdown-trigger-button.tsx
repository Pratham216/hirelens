import type { ButtonHTMLAttributes, ReactNode, Ref } from "react";

export interface DropdownTriggerButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "style"> {
  children: ReactNode;
  ref?: Ref<HTMLButtonElement>;
}

export function DropdownTriggerButton({
  children,
  ref,
  type = "button",
  ...props
}: DropdownTriggerButtonProps) {
  return (
    <button
      className="inline-flex h-10 w-full cursor-pointer items-center justify-between gap-3 rounded-lg border border-border bg-white px-3.5 font-medium text-fg text-sm shadow-2xs transition-colors hover:border-brand-400 hover:bg-brand-50/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 data-[state=open]:border-brand-500 data-[state=open]:bg-brand-50 md:w-auto md:min-w-36"
      ref={ref}
      type={type}
      {...props}
    >
      {children}
    </button>
  );
}
