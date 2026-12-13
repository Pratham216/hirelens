import type React from "react";

interface LogoProps {
  className?: string;
}

const Logo: React.FC<LogoProps> = ({ className = "h-10 w-auto" }) => (
  <div className="flex shrink-0 items-center">
    <img
      alt="HireLens logo"
      className={className}
      height="40"
      src="/hirelens-logo.svg"
      width="23"
    />
  </div>
);

export { Logo };
