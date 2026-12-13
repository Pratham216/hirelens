import { HIRING_STAGES } from "@hirelens/contracts/hiring-stages";
import type React from "react";
import { MenuItemButton } from "@/components/primitives/menu-item-button";

export interface CsvDownloadMenuContentProps {
  onDownload: (stageParam?: string) => Promise<void>;
  counts?: {
    all: number;
    shortlisted: number;
    didNotPick: number;
    rejected: number;
    quit: number;
  };
}

export const CsvDownloadMenuContent: React.FC<CsvDownloadMenuContentProps> = ({
  onDownload,
  counts,
}) => {
  return (
    <div className="flex flex-col">
      <MenuItemButton
        onClick={() => {
          onDownload();
        }}
        type="button"
      >
        All candidates{counts ? ` (${counts.all})` : ""}
      </MenuItemButton>
      <MenuItemButton
        onClick={() => {
          onDownload(HIRING_STAGES.SHORTLISTED);
        }}
        type="button"
      >
        Shortlisted{counts ? ` (${counts.shortlisted})` : ""}
      </MenuItemButton>
      <MenuItemButton
        onClick={() => {
          onDownload(HIRING_STAGES.DID_NOT_PICK);
        }}
        type="button"
      >
        Did Not Pick{counts ? ` (${counts.didNotPick})` : ""}
      </MenuItemButton>
      <MenuItemButton
        onClick={() => {
          onDownload(HIRING_STAGES.REJECTED);
        }}
        type="button"
      >
        Rejected{counts ? ` (${counts.rejected})` : ""}
      </MenuItemButton>
      <MenuItemButton
        onClick={() => {
          onDownload(HIRING_STAGES.QUIT);
        }}
        type="button"
      >
        Quit{counts ? ` (${counts.quit})` : ""}
      </MenuItemButton>
    </div>
  );
};
