import { Download, Loader2 } from "lucide-react";
import { useState } from "react";
import { MenuItemButton } from "@/components/primitives/menu-item-button";
import { MenuPopover } from "@/components/primitives/menu-popover";
import { SecondaryButton } from "@/components/primitives/secondary-button";

export interface TalentPoolExportMenuProps {
  selectedCount: number;
  matchedCount: number;
  isExporting?: boolean;
  onExportAll: () => void;
  onExportSelected: () => void;
}

const enabledItemClass =
  "px-3 py-1.5 text-sm focus:bg-transparent focus:outline-none focus:text-fg hover:bg-brand-50 hover:text-brand-700 focus:hover:bg-brand-50 focus:hover:text-brand-700";
const disabledItemClass =
  "cursor-not-allowed px-3 py-1.5 text-sm text-fg-muted hover:bg-transparent focus:bg-transparent";

export function TalentPoolExportMenu({
  selectedCount,
  matchedCount,
  isExporting = false,
  onExportAll,
  onExportSelected,
}: TalentPoolExportMenuProps) {
  const [open, setOpen] = useState(false);
  const canExportAll = matchedCount > 0;
  const canExportSelected = selectedCount > 0;

  return (
    <MenuPopover
      onOpenChange={setOpen}
      open={open}
      showArrow
      trigger={
        <SecondaryButton
          disabled={isExporting || !(canExportAll || canExportSelected)}
          tone="neutral"
        >
          {isExporting ? (
            <Loader2 className="h-4 w-4 animate-spin text-brand-500" />
          ) : (
            <Download className="h-4 w-4 text-brand-500" />
          )}
          <span>{isExporting ? "Exporting…" : "Export Candidates"}</span>
        </SecondaryButton>
      }
    >
      <div className="flex min-w-44 flex-col">
        <MenuItemButton
          className={
            canExportAll && !isExporting ? enabledItemClass : disabledItemClass
          }
          density="tight"
          onClick={() => {
            if (!(canExportAll && !isExporting)) {
              return;
            }
            setOpen(false);
            onExportAll();
          }}
        >
          Export All ({matchedCount.toLocaleString()})
        </MenuItemButton>
        <MenuItemButton
          className={
            canExportSelected && !isExporting
              ? enabledItemClass
              : disabledItemClass
          }
          density="tight"
          onClick={() => {
            if (!(canExportSelected && !isExporting)) {
              return;
            }
            setOpen(false);
            onExportSelected();
          }}
        >
          Export Selected ({selectedCount.toLocaleString()})
        </MenuItemButton>
      </div>
    </MenuPopover>
  );
}
