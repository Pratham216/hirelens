import type React from "react";
import { CheckboxField } from "@/components/primitives/checkbox-field";

interface RememberMeCheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export const RememberMeCheckbox: React.FC<RememberMeCheckboxProps> = ({
  checked,
  onChange,
}) => (
  <div className="flex items-center">
    <CheckboxField
      checked={checked}
      id="remember-me"
      label="Remember me"
      onCheckedChange={onChange}
    />
  </div>
);
