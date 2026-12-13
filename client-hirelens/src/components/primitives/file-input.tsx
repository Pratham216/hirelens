import { HiddenInput } from "@hirelens/ui/hidden-input";
import type { InputHTMLAttributes, Ref } from "react";

export interface FileInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "className" | "type"> {
  ref?: Ref<HTMLInputElement>;
  visuallyHidden?: "hidden" | "sr-only";
}

export function FileInput({
  ref,
  visuallyHidden = "hidden",
  ...props
}: FileInputProps) {
  return (
    <HiddenInput
      intent={visuallyHidden === "sr-only" ? "label" : "button"}
      ref={ref}
      {...props}
    />
  );
}
