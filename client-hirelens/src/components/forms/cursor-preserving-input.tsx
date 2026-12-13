import type { ComponentProps } from "react";
import { useRef } from "react";
import { TextField } from "@/components/primitives/text-field";

type TextFieldProps = ComponentProps<typeof TextField>;

interface CursorPreservingInputProps
  extends Omit<TextFieldProps, "value" | "onChange" | "ref"> {
  value: string;
  onChange: (value: string) => void;
}

export function CursorPreservingInput({
  value,
  onChange,
  ...textFieldProps
}: CursorPreservingInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;

    const cursorPosition = e.target.selectionStart;

    onChange(newValue);

    setTimeout(() => {
      if (inputRef.current && cursorPosition !== null) {
        const position = Math.min(cursorPosition, newValue.length);
        inputRef.current.setSelectionRange(position, position);
      }
    }, 0);
  };

  return (
    <TextField
      {...textFieldProps}
      onChange={handleChange}
      ref={inputRef}
      value={value}
    />
  );
}
