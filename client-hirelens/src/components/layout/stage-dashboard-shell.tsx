import { Search } from "lucide-react";
import type { ReactNode } from "react";
import { ShowFavouritesButton } from "@/components/primitives/show-favourites-button";
import { TextField } from "@/components/primitives/text-field";
import { SkeletonList } from "@/components/primitives/ui-kit";

export function PageShell({ children }: { children: ReactNode }) {
  return <div className="mt-15 mr-4 ml-32 min-h-dashboard p-6">{children}</div>;
}

export function PageHeader({
  title,
  count,
  showOnlyFavorites,
  onToggleFavorites,
}: {
  title: string;
  count: number;
  showOnlyFavorites: boolean;
  onToggleFavorites: () => void;
}) {
  return (
    <div className="mb-4 flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
      <div className="flex items-center gap-3">
        <h1 className="font-semibold text-2xl text-fg tracking-tight">
          {title} <span className="mt-1 text-xl">({count})</span>
        </h1>
        <ShowFavouritesButton
          active={showOnlyFavorites}
          onClick={onToggleFavorites}
        />
      </div>
    </div>
  );
}

export function DashboardSearchBar({
  value,
  onChange,
  placeholder,
  onFocus,
  onMouseEnter,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  onFocus?: () => void;
  onMouseEnter?: () => void;
}) {
  return (
    <div className="relative w-full sm:w-96">
      <Search className="absolute top-2.5 left-3 h-5 w-5 text-fg-muted" />
      <TextField
        onChange={(e) => onChange(e.target.value)}
        onFocus={onFocus}
        onMouseEnter={onMouseEnter}
        placeholder={placeholder}
        type="text"
        value={value}
        variant="search"
      />
    </div>
  );
}

export function LoadingState({ message }: { message: string }) {
  return <SkeletonList density="table" message={message} rows={5} />;
}
