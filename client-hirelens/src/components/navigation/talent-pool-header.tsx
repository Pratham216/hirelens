import { memo } from "react";
import { TalentPoolExportMenu } from "@/components/navigation/talent-pool-export-menu";
import { ShowFavouritesButton } from "@/components/primitives/show-favourites-button";

export interface TalentPoolHeaderProps {
  totalCount: number;
  showOnlyFavorites: boolean;
  onToggleShowOnlyFavorites: () => void;
  selectedCount?: number;
  isExporting?: boolean;
  onExportAll?: () => void;
  onExportSelected?: () => void;
}

function TalentPoolHeaderComponent({
  totalCount,
  showOnlyFavorites,
  onToggleShowOnlyFavorites,
  selectedCount = 0,
  isExporting = false,
  onExportAll,
  onExportSelected,
}: TalentPoolHeaderProps) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="mb-2 flex items-center gap-3">
          <h1 className="font-semibold text-2xl text-fg tracking-tight">
            Talent Pool{" "}
            <span className="font-semibold text-fg text-lg">
              ({totalCount.toLocaleString()})
            </span>
          </h1>
          <ShowFavouritesButton
            active={showOnlyFavorites}
            onClick={onToggleShowOnlyFavorites}
          />
        </div>
        <p className="mt-1 text-fg-muted text-sm">
          Everyone who has applied to your jobs. Click a candidate to see
          their applications.
        </p>
      </div>

      <div className="flex items-center gap-2.5">
        {onExportAll && onExportSelected ? (
          <TalentPoolExportMenu
            isExporting={isExporting}
            matchedCount={totalCount}
            onExportAll={onExportAll}
            onExportSelected={onExportSelected}
            selectedCount={selectedCount}
          />
        ) : null}
      </div>
    </div>
  );
}

export const TalentPoolHeader = memo(TalentPoolHeaderComponent);
