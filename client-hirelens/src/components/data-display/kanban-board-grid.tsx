import type React from "react";
import type { Candidate } from "@/types/candidate";
import type { ClientKanbanColumn } from "@/utils/map/kanban";
import { CLIENT_KANBAN_COLUMNS } from "@/utils/map/kanban";
import { columnMinHeightClass } from "@/utils/map/kanban-card";
import type { KanbanColumnOptions } from "./kanban-column-options";

type KanbanBoardGridRenderColumn = (
  column: ClientKanbanColumn,
  list: Candidate[],
  options?: KanbanColumnOptions
) => React.ReactNode;

export interface KanbanBoardGridProps {
  inReviewList: Candidate[];
  interviewList: Candidate[];
  hiredList: Candidate[];
  offerSentList: Candidate[];
  mainColumnMinHeight: string;
  renderColumn: KanbanBoardGridRenderColumn;
}

export function KanbanBoardGrid({
  inReviewList,
  interviewList,
  hiredList,
  offerSentList,
  mainColumnMinHeight,
  renderColumn,
}: KanbanBoardGridProps) {
  return (
    <div className="grid flex-1 grid-cols-1 items-stretch gap-x-6 md:grid-cols-4">
      {renderColumn(CLIENT_KANBAN_COLUMNS[0], inReviewList, {
        fillHeight: true,
        minHeightClass: columnMinHeightClass(
          inReviewList.length,
          mainColumnMinHeight
        ),
        withBottomMargin: true,
      })}
      {renderColumn(CLIENT_KANBAN_COLUMNS[1], interviewList, {
        fillHeight: true,
        minHeightClass: columnMinHeightClass(
          interviewList.length,
          mainColumnMinHeight
        ),
        withBottomMargin: true,
      })}
      {renderColumn(CLIENT_KANBAN_COLUMNS[2], hiredList, {
        fillHeight: true,
        minHeightClass: columnMinHeightClass(
          hiredList.length,
          mainColumnMinHeight
        ),
        withBottomMargin: true,
      })}
      {renderColumn(CLIENT_KANBAN_COLUMNS[3], offerSentList, {
        fillHeight: true,
        minHeightClass: columnMinHeightClass(
          offerSentList.length,
          mainColumnMinHeight
        ),
        withBottomMargin: true,
      })}
    </div>
  );
}
