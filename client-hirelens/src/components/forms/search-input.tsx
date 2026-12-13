import type React from "react";
import { SearchField } from "@/components/forms/search-field";

export const SearchInput: React.FC<SearchInputProps> = ({
  value,
  onChange,
  placeholder = "Search by name/email",
}) => (
  <div className="w-64 min-w-56">
    <SearchField
      className="h-10 rounded-lg border-border text-sm shadow-2xs placeholder:text-sm focus:border-signal-500"
      icon="lucide"
      onChange={onChange}
      placeholder={placeholder}
      shape="rect"
      value={value}
    />
  </div>
);

export interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}
