import { RouteLoadingFallback } from "@/components/primitives/ui-kit";

export function GuardLoading({ label = "Loading…" }: { label?: string }) {
  return (
    <div>
      <span className="sr-only">{label}</span>
      <RouteLoadingFallback />
    </div>
  );
}
