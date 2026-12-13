import { useState } from "react";
import { FilterChipButton } from "@/components/primitives/filter-chip-button";
import { LinkButton } from "@/components/primitives/link-button";
import { TextField } from "@/components/primitives/text-field";
import type { AdminUserSearchResult } from "@/types/admin";

export function UserSearchPanel({
  results,
  isLoading,
  onSearch,
  onPick,
}: {
  results: AdminUserSearchResult[];
  isLoading: boolean;
  onSearch: (query: string) => void;
  onPick: (result: AdminUserSearchResult) => void;
}) {
  const [input, setInput] = useState("");

  return (
    <div className="w-full rounded-lg bg-white p-4 shadow">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="font-semibold text-xl">Find user</h2>
      </div>
      <div className="flex gap-2">
        <TextField
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && input.trim().length > 1) {
              onSearch(input.trim());
            }
          }}
          placeholder="Email or name..."
          value={input}
          variant="search"
        />
        <FilterChipButton
          active={false}
          disabled={input.trim().length < 2 || isLoading}
          onClick={() => onSearch(input.trim())}
        >
          {isLoading ? "Searching..." : "Search"}
        </FilterChipButton>
      </div>
      {results.length > 0 && (
        <div className="mt-2 max-h-60 overflow-auto text-sm">
          {results.map((row) => (
            <div
              className="mb-1 rounded border border-border p-2"
              key={row.userId}
            >
              <LinkButton onClick={() => onPick(row)}>
                <span className="font-semibold">
                  {[row.firstName, row.lastName].filter(Boolean).join(" ") ||
                    row.email ||
                    row.userId}
                </span>
              </LinkButton>
              <div className="text-fg-muted text-xs">
                {row.email ?? "no email"} · {row.role ?? "—"} ·{" "}
                {row.organisationName ?? "no org"}
              </div>
              <div className="font-mono text-fg-muted text-xs">
                {row.userId}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
