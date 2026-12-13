import type { ChangeEvent, InputHTMLAttributes, ReactNode } from "react";
import { useCallback, useRef } from "react";
import { HiddenInput } from "./hidden-input";

interface FilePickerRenderState {
  openPicker: () => void;
}

export interface FilePickerProps
  extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    "type" | "className" | "children"
  > {
  children: (controls: FilePickerRenderState) => ReactNode;
}

export function FilePicker({
  children,
  onChange,
  ...inputProps
}: FilePickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const openPicker = useCallback(() => {
    inputRef.current?.click();
  }, []);

  const handleChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      onChange?.(event);
      event.currentTarget.value = "";
    },
    [onChange]
  );

  return (
    <>
      <HiddenInput ref={inputRef} {...inputProps} onChange={handleChange} />
      {children({ openPicker })}
    </>
  );
}
