import { Checkbox } from "@hirelens/ui/checkbox";
import { Field } from "./field";

export interface CheckboxFieldProps {
  label: string;
  hint?: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  invalid?: boolean;
  id?: string;
}

export function CheckboxField({
  label,
  hint,
  checked,
  onCheckedChange,
  invalid = false,
  id,
}: CheckboxFieldProps) {
  return (
    <Field hint={hint}>
      <label
        className="flex cursor-pointer items-center gap-2 text-fg-muted transition-colors hover:text-fg"
        htmlFor={id}
      >
        <Checkbox
          aria-invalid={invalid || undefined}
          checked={checked}
          id={id}
          onCheckedChange={(next) => onCheckedChange(next === true)}
          tone={invalid ? "danger" : "default"}
        />
        <span className="text-sm">{label}</span>
      </label>
    </Field>
  );
}
