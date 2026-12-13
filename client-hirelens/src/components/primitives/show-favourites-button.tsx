import { cn } from "@hirelens/client-utils/cn";
import { Star } from "lucide-react";

export function ShowFavouritesButton({
  active,
  onClick,
}: {
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      aria-label="Show Favourites"
      aria-pressed={active}
      className={cn(
        "group flex cursor-pointer items-center overflow-hidden rounded-lg border bg-white px-2 py-2 font-semibold text-fg-muted text-sm transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal-500 focus-visible:ring-offset-2",
        active
          ? "border-brand-500"
          : "border-border-strong hover:border-brand-500"
      )}
      onClick={onClick}
      type="button"
    >
      <Star
        aria-hidden="true"
        className={cn(
          "h-5 w-5 shrink-0 text-brand-500",
          active ? "fill-brand-200" : "fill-transparent"
        )}
      />
      <span className="max-w-0 overflow-hidden whitespace-nowrap opacity-0 transition-expand duration-300 group-hover:ml-2 group-hover:max-w-32 group-hover:opacity-100">
        Show Favourites
      </span>
    </button>
  );
}
