import { cn } from "@hirelens/client-utils/cn";
import type { MouseEvent } from "react";
import { memo } from "react";
import { OverlayButton } from "@/components/primitives/overlay-button";

interface SkillsCellRendererProps {
  value: string;
  onRowClick: (event: MouseEvent<HTMLButtonElement>) => void;
  tone?: "default" | "muted";
}

function getUniqueSkillsWithOccurrences(skills: string[]): Array<{
  item: string;
  occurrence: number;
}> {
  const occurrences = new Map<string, number>();
  return skills.map((item) => {
    const occurrence = (occurrences.get(item) ?? 0) + 1;
    occurrences.set(item, occurrence);
    return { item, occurrence };
  });
}

function SkillsCellRendererComponent({
  value,
  onRowClick,
  tone = "default",
}: SkillsCellRendererProps) {
  if (typeof value !== "string") {
    return null;
  }

  const skills = value
    .split(" , ")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);

  if (skills.length === 0) {
    return null;
  }

  const uniqueSkills = getUniqueSkillsWithOccurrences(skills);

  return (
    <>
      <OverlayButton
        className="cursor-pointer border-none bg-transparent p-0 text-left"
        label="View details"
        onClick={onRowClick}
      />
      <ul
        className={cn(
          "wrap-anywhere -mt-3 mb-0 min-w-0 max-w-full list-disc pt-0 pr-6 pl-11.5 text-sm",
          tone === "muted" ? "text-fg-muted" : "text-black"
        )}
      >
        {uniqueSkills.map(({ item, occurrence }) => (
          <li
            className="wrap-break-word text-left"
            key={`${item}:${occurrence}`}
          >
            {item}
          </li>
        ))}
      </ul>
    </>
  );
}

export const SkillsCellRenderer = memo(SkillsCellRendererComponent);

