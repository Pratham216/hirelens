import { cn } from "@hirelens/client-utils/cn";
import type { ReactNode } from "react";
import { type RefObject, useRef } from "react";
import { useEventListener } from "usehooks-ts";

interface KanbanColumnDragHandlers {
  onDrag: (e: DragEvent) => void;
  onDragEnd: () => void;
  onDragLeave: (e: DragEvent) => void;
  onDragOver: (e: DragEvent, columnId: string) => void;
  onDragStart: (e: DragEvent, candidateId: string) => void;
  onDrop: (e: DragEvent, columnId: string) => void;
}

interface KanbanDropZoneProps {
  columnId: string;
  acceptDrop: boolean;
  handlers: KanbanColumnDragHandlers;
  ariaLabel: string;
  layout: string;
  tone: string;
  children: ReactNode;
}

function resolveDraggedCardId(target: EventTarget | null): string | null {
  if (!(target instanceof HTMLElement)) {
    return null;
  }
  return (
    target.closest("[data-candidate-id]")?.getAttribute("data-candidate-id") ??
    null
  );
}

export function KanbanDropZone({
  columnId,
  acceptDrop,
  handlers,
  ariaLabel,
  layout,
  tone,
  children,
}: KanbanDropZoneProps) {
  const dropZoneRef = useRef<HTMLElement>(null);
  const zoneRef = dropZoneRef as RefObject<HTMLElement>;
  useEventListener(
    "dragstart",
    (e) => {
      const candidateId = resolveDraggedCardId(e.target);
      if (!candidateId) {
        return;
      }
      handlers.onDragStart(e, candidateId);
    },
    zoneRef
  );
  useEventListener(
    "drag",
    (e) => {
      handlers.onDrag(e);
    },
    zoneRef
  );
  useEventListener(
    "dragend",
    () => {
      handlers.onDragEnd();
    },
    zoneRef
  );
  useEventListener(
    "dragover",
    (e) => {
      if (!acceptDrop) {
        return;
      }
      handlers.onDragOver(e, columnId);
    },
    zoneRef
  );
  useEventListener(
    "drop",
    (e) => {
      if (!acceptDrop) {
        return;
      }
      handlers.onDrop(e, columnId);
    },
    zoneRef
  );
  useEventListener(
    "dragleave",
    (e) => {
      if (!acceptDrop) {
        return;
      }
      handlers.onDragLeave(e);
    },
    zoneRef
  );
  return (
    <section
      aria-label={ariaLabel}
      className={cn("mb-4 flex", layout, tone)}
      ref={dropZoneRef}
    >
      {children}
    </section>
  );
}
