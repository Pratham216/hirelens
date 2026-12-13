import { Star } from "lucide-react";
import type { FC } from "react";
import { memo } from "react";
import { IconButton } from "@/components/primitives/icon-button";
import { StatusBadge } from "@/components/primitives/ui-kit";
import { useIsCandidateFavorite } from "@/hooks/flow/use-favorites";
import type { NameCellData } from "@/types/candidate";
import { isNameCellData } from "@/utils/parse/guards";
import { useToggleFavoriteMutation } from "../../hooks/flow/favorites-helpers";

export interface NameCellRenderer3Props {
  value: NameCellData;
}

const NameCellRendererComponent3: FC<NameCellRenderer3Props> = ({ value }) => {
  const isCandidateFavorite = useIsCandidateFavorite();
  const { mutate: toggleFavorite } = useToggleFavoriteMutation();

  if (!isNameCellData(value)) {
    return null;
  }

  const { displayName: name, id, email } = value;
  const isFav = isCandidateFavorite({ _id: id, email });

  return (
    <div className="flex w-full flex-row items-start">
      <div className="min-w-0 flex-1">
        <div className="flex flex-row flex-nowrap items-start gap-2">
          <div className="wrap-break-word min-w-0 flex-1 cursor-pointer text-left font-semibold text-fg text-sm">
            <span className="align-middle">{name}</span>
            {isFav && (
              <IconButton
                label="Remove from favorites"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleFavorite({
                    idOrEmail: id,
                    email,
                    desiredFavorite: false,
                  });
                }}
              >
                <Star className="h-5 w-5 fill-brand-200 text-brand-500" />
              </IconButton>
            )}
          </div>
          {(() => {
            const typeTag = value.sourceTag;
            const displayText =
              typeTag === "Incoming Leads" ? "Incoming" : typeTag;
            const toneByTag = {
              Uploaded: "warning",
              Imported: "success",
            } as const;
            const tone =
              typeTag in toneByTag
                ? toneByTag[typeTag as keyof typeof toneByTag]
                : "brand";

            return (
              <StatusBadge className="shrink-0 whitespace-nowrap" tone={tone}>
                {displayText}
              </StatusBadge>
            );
          })()}
        </div>
        <div className="mt-0.5 text-left text-fg-muted text-xs">
          <div>{value.experienceSummary}</div>
          {value.appliedDate && (
            <div className="mt-0.5 text-fg-muted/80 text-xs">
              {value.appliedDate}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const NameCellRenderer3 = memo(NameCellRendererComponent3);
