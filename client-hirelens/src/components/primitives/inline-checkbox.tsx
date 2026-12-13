import { Checkbox } from "@hirelens/ui/checkbox";

export interface InlineCheckboxProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  className?: string;
  tone?: "default" | "danger" | "brand";
  size?: "default" | "lg";
  disabled?: boolean;
  label?: string;
  id?: string;
}

export function InlineCheckbox({
  checked,
  onCheckedChange,
  className,
  tone = "default",
  size = "default",
  disabled,
  label,
  id,
}: InlineCheckboxProps) {
  return (
    <Checkbox
      aria-label={label}
      checked={checked}
      className={className}
      disabled={disabled}
      id={id}
      onCheckedChange={(value) => onCheckedChange(value === true)}
      size={size}
      tone={tone}
    />
  );
}
