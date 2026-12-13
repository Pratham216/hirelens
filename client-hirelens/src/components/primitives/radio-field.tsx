import type { ReactNode } from "react";

export interface RadioFieldProps {
  variant?: "native" | "custom";
  label: ReactNode;
  name: string;
  value: string;
  checked: boolean;
  onChange: () => void;
  disabled?: boolean;
}

export function RadioField({
  variant = "native",
  label,
  name,
  value,
  checked,
  onChange,
  disabled = false,
}: RadioFieldProps) {
  if (variant === "custom") {
    return (
      <label className="flex w-fit cursor-pointer items-center">
        <input
          checked={checked}
          className="peer hidden"
          disabled={disabled}
          name={name}
          onChange={onChange}
          type="radio"
          value={value}
        />
        <span className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-border-strong bg-white peer-checked:border-signal-500 peer-checked:bg-brand-500" />
        <span className="ml-2 whitespace-nowrap text-sm">{label}</span>
      </label>
    );
  }
  return (
    <label className="flex cursor-pointer items-center gap-1.5 font-medium text-base text-black">
      <input
        checked={checked}
        className="accent-signal-500"
        disabled={disabled}
        name={name}
        onChange={onChange}
        type="radio"
        value={value}
      />
      {label}
    </label>
  );
}
