import { Inbox } from "lucide-react";
import { Button } from "../src/button";
import { EmptyState } from "../src/empty-state";
import { ErrorState } from "../src/error-state";

export default {
  title: "Primitives/EmptyErrorStates",
  component: EmptyState,
};

export function EmptyDefault() {
  return (
    <div className="w-96">
      <EmptyState
        action={<Button type="button">Back to Resume Pool</Button>}
        description="No candidates match the current filters."
        icon={<Inbox className="h-10 w-10 text-fg-muted" />}
        title="No candidates"
      />
    </div>
  );
}

export function EmptyBare() {
  return <EmptyState title="Nothing here yet" variant="bare" />;
}

export function ErrorWithRetry() {
  return (
    <div className="w-96">
      <ErrorState
        error="Dashboard took too long to load."
        onRetry={() => undefined}
        title="Something went wrong"
      />
    </div>
  );
}

export function ErrorBare() {
  return <ErrorState error="Agency not found." variant="bare" />;
}
