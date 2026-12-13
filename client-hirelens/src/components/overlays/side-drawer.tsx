import { clsx } from "clsx";
import { useCallback, useRef, useState } from "react";
import type { FetchJobsForImport } from "@/hooks/flow/use-import-job-loader";
import { useSideDrawerForm } from "@/hooks/form/use-drawer-form";
import type {
  AllFilters,
  RightDrawerFilters,
} from "@/types/candidate";
import {
  useApplyFiltersHandler,
  useSideDrawerActions,
} from "../../hooks/form/drawer-form-helpers";
import { AddCandidatesSection } from "./side-drawer-add-candidates";
import { SideDrawerDialogsView } from "./side-drawer-dialogs-view";
import { SideDrawerFiltersPanel } from "./side-drawer-filters-panel";
import { SideDrawerToggleButton } from "./side-drawer-toggle-button";
export interface RightDrawerProps {
  filters: AllFilters;
  applyFilters: (newFilters: Partial<RightDrawerFilters>) => void;
  jobId: string;
  onOpenUploadDialog: (files?: File[]) => void;
  onImportDone?: () => void;
  fetchJobs: FetchJobsForImport;
  isOpen?: boolean;
  onToggle?: (isOpen: boolean) => void;
  isCandidateProfileOpen?: boolean;
}

export function RightDrawer({
  filters,
  applyFilters,
  jobId,
  onOpenUploadDialog,
  onImportDone,
  fetchJobs,
  isOpen: controlledIsOpen,
  onToggle,
  isCandidateProfileOpen = false,
}: RightDrawerProps) {
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);

  const isOpen =
    controlledIsOpen === undefined ? internalIsOpen : controlledIsOpen;

  const { control, handleSubmit } = useSideDrawerForm(filters);
  const { handleUploadFilesClick } = useSideDrawerActions(onOpenUploadDialog);

  const previousActiveRef = useRef<HTMLElement | null>(null);
  if (isOpen && previousActiveRef.current === null) {
    previousActiveRef.current =
      typeof document === "undefined"
        ? null
        : (document.activeElement as HTMLElement | null);
  }

  const toggleDrawer = useCallback(() => {
    const newState = !isOpen;
    if (!newState) {
      previousActiveRef.current?.focus?.();
      previousActiveRef.current = null;
    }
    if (onToggle) {
      onToggle(newState);
    } else {
      setInternalIsOpen(newState);
    }
  }, [isOpen, onToggle]);

  const drawerRef = useRef<HTMLElement | null>(null);
  const setDrawerRef = useCallback(
    (node: HTMLElement | null) => {
      drawerRef.current = node;
      if (node && isOpen) {
        node.focus?.();
      }
    },
    [isOpen]
  );

  const handleApplyFilters = useApplyFiltersHandler(
    handleSubmit,
    filters,
    applyFilters
  );

  return (
    <>
      {isCandidateProfileOpen ? null : (
        <SideDrawerToggleButton isOpen={isOpen} onToggle={toggleDrawer} />
      )}

      <SideDrawerDialogsView
        fetchJobs={fetchJobs}
        isImportDialogOpen={isImportDialogOpen}
        jobId={jobId}
        onCloseImportDialog={() => setIsImportDialogOpen(false)}
        onImportDone={onImportDone}
      />

      <div
        aria-hidden={!isOpen}
        className={clsx(
          "pointer-events-none fixed top-0 right-0 z-40 h-screen w-90 overflow-hidden transition-transform duration-300 ease-in-out",
          isOpen ? "translate-x-0" : "translate-x-full"
        )}
        onKeyDown={(e) => {
          if (e.key !== "Escape") {
            return;
          }
          if (!isOpen) {
            return;
          }
          toggleDrawer();
        }}
        role="none"
      >
        <aside
          aria-label="Candidate filters"
          className="pointer-events-auto mt-16 max-h-drawer w-full overflow-x-hidden overflow-y-auto border-border border-l bg-surface-muted p-4 shadow-xl"
          id="candidate-filter-drawer"
          inert={!isOpen}
          ref={setDrawerRef}
        >
          <div className="flex w-full flex-col gap-4 pb-6">
            <AddCandidatesSection
              onImportClick={() => setIsImportDialogOpen(true)}
              onUploadClick={handleUploadFilesClick}
            />

            <SideDrawerFiltersPanel
              control={control}
              onApplyFilters={handleApplyFilters}
            />
          </div>
        </aside>
      </div>
    </>
  );
}
