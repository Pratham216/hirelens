import { useCallback, useRef, useState } from "react";
import type {
  Control,
  FieldErrors,
  UseFieldArrayReturn,
} from "react-hook-form";
import { useTimeout } from "usehooks-ts";
import {
  AddCustomCompetencyButton,
  AddRemoveButtons,
} from "@/components/actions/action-composites";
import { AddCustomInput } from "@/components/forms/add-custom-input";
import { useNotify } from "@/hooks/feedback/use-notify";
import type { CriteriaFormData } from "@/schemas/screening-criteria-criteria-form-schema";
import { SkillItem } from "./skill-item";

const STRIP_LEADING_DASH_RE = /^[-–—*•]\s+/;

export function SkillSection({
  title,
  control,
  fieldArrayName,
  fields,
  namePrefix,
  errors,
  onDelete,
  onAdd,
  deleteDelay = 500,
}: SkillSectionProps) {
  const notify = useNotify();
  const [isNewComp, setIsNewComp] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [pendingDelete, setPendingDelete] = useState<{
    index: number;
    fieldId: string;
    skillName: string;
  } | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const focusInputRef = useCallback((el: HTMLInputElement | null) => {
    inputRef.current = el;
    el?.focus();
  }, []);

  useTimeout(
    () => {
      if (pendingDelete) {
        onDelete(pendingDelete.index);
      }
    },
    pendingDelete ? deleteDelay : null
  );

  useTimeout(
    () => {
      if (pendingDelete) {
        notify.success(
          `${title} "${pendingDelete.skillName}" deleted successfully!`
        );
        setPendingDelete(null);
      }
    },
    pendingDelete ? deleteDelay : null
  );

  const handleNewCompetency = () => {
    setIsNewComp((prev) => !prev);
  };

  const handleAddClick = () => {
    const trimmed = inputValue.replace(STRIP_LEADING_DASH_RE, "").trim();
    if (trimmed) {
      onAdd(trimmed);

      notify.success(`${title} "${trimmed}" added successfully!`);
    }
    setInputValue("");
    setIsNewComp(false);

    if (inputRef.current) {
      inputRef.current.blur();
    }

    setTimeout(() => {
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }

      const textareas = document.querySelectorAll("textarea");
      for (const textarea of textareas) {
        if (textarea === document.activeElement) {
          textarea.blur();
        }
      }
    }, 0);
  };

  const handleRemoveClick = () => {
    setInputValue("");
    setIsNewComp(false);

    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  };

  const handleDeleteWithToast = (index: number) => {
    const skillItemToDelete = fields.fields[index];
    const skillName = skillItemToDelete?.question || "item";
    const fieldId = skillItemToDelete.id;

    setPendingDelete({ index, fieldId, skillName });
  };

  const sectionErrors = errors?.[fieldArrayName];

  return (
    <section className="flex h-fit w-full flex-col rounded-2xl border border-border bg-white shadow-2xs">
      <header className="flex items-center justify-between gap-3 border-border border-b px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <span className="h-5 w-1 rounded-full bg-brand-500" />
          <h2 className="font-semibold text-base text-fg">{title}</h2>
          <span className="rounded-full bg-surface-muted px-2 py-0.5 font-medium text-fg-muted text-xs">
            {fields.fields.length}
          </span>
        </div>
      </header>
      <div className="flex h-fit w-full flex-col gap-4 px-3 py-2 [&_textarea]:max-h-40">
        <div className="w-full divide-y divide-border">
          {fields.fields.map((field, index) => (
            <SkillItem
              control={control}
              fieldArrayName={fieldArrayName}
              fieldError={
                Array.isArray(sectionErrors) ? sectionErrors[index] : undefined
              }
              index={index}
              isDeleting={pendingDelete?.fieldId === field.id}
              key={field.id}
              namePrefix={namePrefix}
              onDelete={handleDeleteWithToast}
            />
          ))}
          {isNewComp ? (
            <div className="flex flex-col gap-2 py-3">
              <AddCustomInput
                onAdd={handleAddClick}
                onChange={(e) => setInputValue(e.target.value)}
                ref={focusInputRef}
                value={inputValue}
              />
              <AddRemoveButtons
                onAdd={handleAddClick}
                onRemove={handleRemoveClick}
              />
            </div>
          ) : null}
          {isNewComp ? null : (
            <div className="w-fit py-3 whitespace-nowrap">
              <AddCustomCompetencyButton onClick={handleNewCompetency} />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export interface SkillSectionProps {
  title: string;
  control: Control<CriteriaFormData>;
  fieldArrayName: keyof CriteriaFormData;
  fields: UseFieldArrayReturn<CriteriaFormData>;
  namePrefix: string;
  errors?: FieldErrors<CriteriaFormData>;
  onDelete: (index: number) => void;
  onAdd: (question: string) => void;
  deleteDelay?: number;
}
