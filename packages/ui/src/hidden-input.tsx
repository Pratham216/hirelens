import type { InputHTMLAttributes, Ref } from "react";

export type HiddenInputIntent = "button" | "label" | "chip";

export interface HiddenInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "className" | "type"> {
  intent?: HiddenInputIntent;
  ref?: Ref<HTMLInputElement>;
}

const HIDDEN_INPUT_INTENT_CLASS: Record<HiddenInputIntent, string> = {
  button: "hidden",
  label: "sr-only",
  chip: "sr-only",
};

export function HiddenInput({
  intent = "button",
  ref,
  ...props
}: HiddenInputProps) {
  return (
    <input
      className={HIDDEN_INPUT_INTENT_CLASS[intent]}
      ref={ref}
      type="file"
      {...props}
    />
  );
}
