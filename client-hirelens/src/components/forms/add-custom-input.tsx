import type React from "react";
import type { Ref } from "react";
import { TextField } from "@/components/primitives/text-field";

interface AddCustomInputProps {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onAdd: () => void;
  placeholder?: string;
  ref?: Ref<HTMLInputElement>;
}

export function AddCustomInput({
  value,
  onChange,
  onAdd,
  placeholder = "Add Custom Question",
  ref,
}: AddCustomInputProps) {
  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      e.stopPropagation();
      onAdd();
    }
  };

  return (
    <div className="flex flex-1 flex-row place-items-start">
      <TextField
        autoFocus={false}
        onChange={onChange}
        onKeyPress={handleKeyPress}
        placeholder={placeholder}
        ref={ref}
        type="text"
        value={value}
        variant="card"
      />
    </div>
  );
}
