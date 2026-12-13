import { Search } from "lucide-react";
import { TextField } from "@/components/primitives/text-field";

export interface SearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  shape?: "rect" | "rounded" | "pill";
  icon?: "lucide" | "none";
  id?: string;
  autoFocus?: boolean;
  className?: string;
}

export function SearchField({
  value,
  onChange,
  placeholder,
  icon = "lucide",
  id,
  autoFocus,
  className,
}: SearchFieldProps) {
  return (
    <div className="relative w-full">
      {icon === "lucide" ? (
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-fg-muted"
        />
      ) : null}
      <TextField
        autoFocus={autoFocus}
        className={className}
        id={id}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        type="text"
        value={value}
        variant="search"
      />
    </div>
  );
}
