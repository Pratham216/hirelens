import { Button } from "../src/button";
import {
  DialogContent,
  DialogDescription,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
} from "../src/dialog";

export default {
  title: "Primitives/Dialog",
  component: DialogContent,
};

export function Default() {
  return (
    <DialogRoot>
      <DialogTrigger asChild>
        <Button type="button">Open dialog</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>Transfer candidates</DialogTitle>
        <p className="mt-2 text-fg-muted text-sm">
          One candidate will be copied to Rita Two.
        </p>
      </DialogContent>
    </DialogRoot>
  );
}

export function WithDescriptionSizeSm() {
  return (
    <DialogRoot defaultOpen>
      <DialogContent size="sm">
        <DialogTitle>Confirm clear</DialogTitle>
        <DialogDescription>
          Three throwaway notifications will be deleted.
        </DialogDescription>
      </DialogContent>
    </DialogRoot>
  );
}

export function SizeXl() {
  return (
    <DialogRoot defaultOpen>
      <DialogContent size="xl">
        <DialogTitle>Job preview</DialogTitle>
        <DialogDescription>E2E Seed QA Engineer, Bengaluru.</DialogDescription>
      </DialogContent>
    </DialogRoot>
  );
}
