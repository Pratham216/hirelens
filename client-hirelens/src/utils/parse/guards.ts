import type { NameCellData } from "@/types/candidate";

export function isNameCellData(value: unknown): value is NameCellData {
  return (
    typeof value === "object" &&
    value !== null &&
    "displayName" in value &&
    "id" in value
  );
}
