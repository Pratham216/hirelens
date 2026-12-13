import { Star } from "lucide-react";
import type React from "react";
import { useIsCandidateFavorite } from "@/hooks/flow/use-favorites";
import type { StageCandidate } from "@/types/dashboard";
import { ensureAbsoluteUrl } from "@/utils/parse/url";
import { useToggleFavoriteMutation } from "../../hooks/flow/favorites-helpers";
import { CopyableText } from "../actions/copyable-text";
import { BrandIcon } from "../primitives/brand-icon";
import { IconButton } from "../primitives/icon-button";

export interface DashboardCandidateNameCellProps {
  candidate: StageCandidate;
}

export const DashboardCandidateNameCell: React.FC<
  DashboardCandidateNameCellProps
> = ({ candidate: c }) => {
  const isCandidateFavorite = useIsCandidateFavorite();
  const { mutate: toggleFavorite } = useToggleFavoriteMutation();

  return (
    <td className="px-6 py-4">
      <div className="flex items-center gap-2">
        {isCandidateFavorite({
          _id: c._id,
          email: c.email,
        }) && (
          <IconButton
            label="Toggle favourite"
            onClick={(e) => {
              e.stopPropagation();
              const key = c._id || c.email;
              if (!key) {
                return;
              }
              toggleFavorite({
                idOrEmail: key,
                email: c.email,
                desiredFavorite: false,
              });
            }}
          >
            <Star className="h-4.5 w-4.5 fill-brand-200 text-brand-500" />
          </IconButton>
        )}
        <div className="font-semibold text-fg text-sm">{c.name}</div>
        {typeof c.linkedin === "string" && c.linkedin.trim() && (
          <a
            className="inline-flex items-center justify-center rounded p-0.5 text-brand-500 transition-colors hover:text-brand-700"
            href={ensureAbsoluteUrl(c.linkedin)}
            onClick={(e) => e.stopPropagation()}
            rel="noreferrer"
            target="_blank"
            title="LinkedIn Profile"
          >
            <BrandIcon height={18} name="linkedin" width={18} />
          </a>
        )}
      </div>
      {c.email?.trim() && (
        <div className="mt-1.5">
          <CopyableText iconType="mail" text={c.email} title="Email" />
        </div>
      )}
      {c.phoneNumber && c.phoneNumber !== "N/A" && (
        <div className="mt-1">
          <CopyableText
            iconType="phone"
            text={c.phoneNumber}
            title="Phone number"
          />
        </div>
      )}
    </td>
  );
};
