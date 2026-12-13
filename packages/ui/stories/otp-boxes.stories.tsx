import { useState } from "react";
import { OtpBoxes } from "../src/otp-boxes";

export default {
  title: "Primitives/OtpBoxes",
  component: OtpBoxes,
};

function InteractiveOtp({
  length = 6,
  tone = "default",
  disabled = false,
}: {
  length?: number;
  tone?: "default" | "error";
  disabled?: boolean;
}) {
  const [value, setValue] = useState("");
  return (
    <div className="flex flex-col gap-2">
      <OtpBoxes
        disabled={disabled}
        length={length}
        onChange={setValue}
        tone={tone}
        value={value}
      />
      <p className="text-fg-muted text-sm">Value: {value || "empty"}</p>
    </div>
  );
}

export function Default() {
  return <InteractiveOtp />;
}

export function FourDigit() {
  return <InteractiveOtp length={4} />;
}

export function ErrorTone() {
  return <InteractiveOtp tone="error" />;
}

export function Disabled() {
  return <InteractiveOtp disabled />;
}
