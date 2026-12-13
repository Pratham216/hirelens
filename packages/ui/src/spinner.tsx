import type { CSSProperties } from "react";

export function Spinner({
  width = 20,
  height = 20,
}: {
  width?: number;
  height?: number;
}) {
  return (
    <output
      aria-label="Loading"
      className="inline-block h-(--spin-h) w-(--spin-w) animate-spin rounded-full border-2 border-brand-500 border-t-transparent"
      style={
        { "--spin-w": `${width}px`, "--spin-h": `${height}px` } as CSSProperties
      }
    />
  );
}
