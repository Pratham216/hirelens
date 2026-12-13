import type { UpdateCandidateDetailsBody } from "@hirelens/contracts/rest-onboarding";
import { updateCandidateDetailsSchema } from "@hirelens/contracts/rest-onboarding";
import { useQueryClient } from "@tanstack/react-query";
import { X } from "lucide-react";
import { Dialog } from "radix-ui";
import { type FormEvent, useState } from "react";
import { IconButton } from "@/components/primitives/icon-button";
import { SecondaryButton } from "@/components/primitives/secondary-button";
import {
  correctionErrorMessage,
  updateCandidateDetails,
} from "@/services/candidate-profile/candidate-corrections.service";
import { notify } from "@/services/notify";

export interface EditableCandidateDetails {
  candidateId: string;
  name: string;
  email: string;
  phone: string;
  linkedin: string;
  experienceYears: number;
  experienceMonths: number;
  skills: string[];
}

const INPUT =
  "h-10 w-full rounded-lg border border-border bg-white px-3 text-fg text-sm focus:border-signal-500 focus:outline-none focus:ring-2 focus:ring-signal-500/20";

function Label({ children, htmlFor }: { children: string; htmlFor: string }) {
  return (
    <label className="mb-1 block font-medium text-fg text-xs" htmlFor={htmlFor}>
      {children}
    </label>
  );
}

function splitSkills(text: string) {
  return text
    .split(/[,\n]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/** Only the fields HR actually changed are sent. */
function changedFields(
  initial: EditableCandidateDetails,
  form: Record<string, string>
): UpdateCandidateDetailsBody {
  const body: Record<string, unknown> = {};
  if (form.name.trim() !== initial.name) body.name = form.name.trim();
  if (form.email.trim().toLowerCase() !== initial.email.toLowerCase())
    body.email = form.email.trim();
  if (form.phone.trim() !== initial.phone) body.phone = form.phone.trim();
  if (form.linkedin.trim() !== initial.linkedin)
    body.linkedin = form.linkedin.trim();
  const years = Number(form.experienceYears || 0);
  const months = Number(form.experienceMonths || 0);
  if (years !== initial.experienceYears || months !== initial.experienceMonths) {
    body.experienceYears = years;
    body.experienceMonths = months;
  }
  const skills = splitSkills(form.skills);
  if (skills.join("\u0000") !== initial.skills.join("\u0000")) body.skills = skills;
  return body as UpdateCandidateDetailsBody;
}

export function CandidateEditDetailsDialog({
  initial,
  open,
  onOpenChange,
}: {
  initial: EditableCandidateDetails;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const queryClient = useQueryClient();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<Record<string, string>>(() => ({
    name: initial.name,
    email: initial.email,
    phone: initial.phone,
    linkedin: initial.linkedin,
    experienceYears: String(initial.experienceYears),
    experienceMonths: String(initial.experienceMonths),
    skills: initial.skills.join(", "),
  }));
  const field = (key: string) => ({
    id: `edit-${key}`,
    value: form[key],
    onChange: (e: { target: { value: string } }) =>
      setForm((f) => ({ ...f, [key]: e.target.value })),
  });

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    const body = changedFields(initial, form);
    if (Object.keys(body).length === 0) {
      onOpenChange(false);
      return;
    }
    const parsed = updateCandidateDetailsSchema.safeParse(body);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      setError(`${String(issue?.path[0] ?? "Field")}: ${issue?.message}`);
      return;
    }
    setSaving(true);
    try {
      await updateCandidateDetails(initial.candidateId, parsed.data);
      await queryClient.invalidateQueries();
      notify.success("Candidate details updated");
      onOpenChange(false);
    } catch (err) {
      setError(correctionErrorMessage(err, "Couldn't save. Please try again."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog.Root onOpenChange={(next) => !saving && onOpenChange(next)} open={open}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[60] bg-overlay/50" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-[60] max-h-[90vh] w-11/12 max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl bg-white p-6 shadow-2xl focus:outline-none">
          <div className="absolute top-4 right-4">
            <IconButton label="Close dialog" onClick={() => onOpenChange(false)} size="sm">
              <X className="h-5 w-5" />
            </IconButton>
          </div>
          <Dialog.Title className="font-semibold text-fg text-lg">
            Edit extracted details
          </Dialog.Title>
          <Dialog.Description className="mt-1 text-fg-muted text-sm">
            Correct anything the AI read wrongly from the resume. Your changes
            are marked as edited by HR. To re-check requirement ratings, change
            them in the requirement list.
          </Dialog.Description>
          <form className="mt-5 grid grid-cols-2 gap-4" onSubmit={onSubmit}>
            <div className="col-span-2">
              <Label htmlFor="edit-name">Full name</Label>
              <input className={INPUT} required {...field("name")} />
            </div>
            <div className="col-span-2 sm:col-span-1">
              <Label htmlFor="edit-email">Email</Label>
              <input className={INPUT} type="email" {...field("email")} />
            </div>
            <div className="col-span-2 sm:col-span-1">
              <Label htmlFor="edit-phone">Phone</Label>
              <input className={INPUT} type="tel" {...field("phone")} />
            </div>
            <div className="col-span-2">
              <Label htmlFor="edit-linkedin">LinkedIn URL</Label>
              <input
                className={INPUT}
                placeholder="https://www.linkedin.com/in/…"
                {...field("linkedin")}
              />
            </div>
            <div>
              <Label htmlFor="edit-experienceYears">Experience (years)</Label>
              <input className={INPUT} max={60} min={0} type="number" {...field("experienceYears")} />
            </div>
            <div>
              <Label htmlFor="edit-experienceMonths">+ months</Label>
              <input className={INPUT} max={11} min={0} type="number" {...field("experienceMonths")} />
            </div>
            <div className="col-span-2">
              <Label htmlFor="edit-skills">Skills (comma-separated)</Label>
              <textarea
                className="min-h-20 w-full rounded-lg border border-border bg-white px-3 py-2 text-fg text-sm focus:border-signal-500 focus:outline-none focus:ring-2 focus:ring-signal-500/20"
                {...field("skills")}
              />
            </div>
            {error ? (
              <p className="col-span-2 text-danger-600 text-sm" role="alert">
                {error}
              </p>
            ) : null}
            <div className="col-span-2 flex justify-end gap-3">
              <SecondaryButton disabled={saving} onClick={() => onOpenChange(false)} type="button">
                Cancel
              </SecondaryButton>
              <button
                className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 font-semibold text-sm text-white hover:bg-brand-700 disabled:opacity-50"
                disabled={saving}
                type="submit"
              >
                {saving ? "Saving…" : "Save changes"}
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
