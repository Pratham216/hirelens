import { Trash2 } from "lucide-react";
import type React from "react";
import { useLayoutEffect, useRef } from "react";
import { type Control, Controller, type FieldErrors } from "react-hook-form";
import { PriorityRadio } from "@/components/forms/radio";
import { IconButton } from "@/components/primitives/icon-button";
import { TextareaField } from "@/components/primitives/textarea-field";
import type { CriteriaFormData } from "@/schemas/screening-criteria-criteria-form-schema";
import { getNestedFieldError } from "@/utils/validate/fields";

const resizeTextarea = (el: HTMLTextAreaElement | null) => {
  if (!el) {
    return;
  }
  el.style.height = "auto";
  el.style.height = `${el.scrollHeight}px`;
};

const AutoSizeSkillTextarea: React.FC<AutoSizeSkillTextareaProps> = ({
  value,
  invalid,
  onChange,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useLayoutEffect(() => {
    resizeTextarea(textareaRef.current);
  });

  return (
    <TextareaField
      autoFocus={false}
      invalid={invalid}
      onChange={(e) => {
        onChange(e.target.value);
        resizeTextarea(e.currentTarget);
      }}
      onInput={(e) => resizeTextarea(e.currentTarget)}
      ref={textareaRef}
      resize="none"
      rows={1}
      value={value}
      variant="skill"
    />
  );
};

interface AutoSizeSkillTextareaProps {
  value: string;
  invalid: boolean;
  onChange: (value: string) => void;
}

export const SkillItem: React.FC<SkillItemComponentProps> = ({
  control,
  fieldArrayName,
  index,
  namePrefix,
  fieldError,
  onDelete,
  isDeleting = false,
}) => {
  const questionFieldName = `${fieldArrayName}.${index}.question` as const;
  const importanceFieldName = `${fieldArrayName}.${index}.importance` as const;
  const shortFormFieldName =
    `${fieldArrayName}.${index}.shortFormOfSkill` as const;

  const questionError = getNestedFieldError(fieldError, "question");
  const importanceError = getNestedFieldError(fieldError, "importance");

  return (
    <div className="flex w-full flex-col gap-2 py-3 xl:flex-row xl:items-center xl:gap-4">
      <div className="flex min-w-0 flex-1 items-center gap-2 text-fg">
        <div className="flex flex-1 flex-col">
          <Controller
            control={control}
            name={shortFormFieldName}
            render={({ field: shortFormField }) => (
              <Controller
                control={control}
                name={questionFieldName}
                render={({ field }) => (
                  <>
                    <AutoSizeSkillTextarea
                      invalid={Boolean(questionError)}
                      onChange={(newValue) => {
                        field.onChange(newValue);
                        shortFormField.onChange(newValue);
                      }}
                      value={field.value ?? ""}
                    />
                    {!!questionError && (
                      <p className="mt-1 ml-1 font-medium text-danger-600 text-xs">
                        {questionError}
                      </p>
                    )}
                  </>
                )}
              />
            )}
          />
        </div>

        <IconButton
          disabled={isDeleting}
          label="Delete skill"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (!isDeleting) {
              onDelete(index);
            }
          }}
          size="xs"
          tone="muted"
          type="button"
        >
          <Trash2 aria-hidden="true" className="h-4 w-4" />
        </IconButton>
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-1 whitespace-nowrap rounded-lg bg-surface-muted p-1" role="radiogroup">
        <Controller
          control={control}
          name={importanceFieldName}
          render={({ field }) => (
            <>
              <div className="flex">
                <PriorityRadio
                  checked={field.value === "Very Important"}
                  name={`${namePrefix}-importance-${index}`}
                  onChange={(value) => field.onChange(value)}
                  value="Very Important"
                />
              </div>
              <div className="flex">
                <PriorityRadio
                  checked={field.value === "Important"}
                  name={`${namePrefix}-importance-${index}`}
                  onChange={(value) => field.onChange(value)}
                  value="Important"
                />
              </div>
              <div className="flex">
                <PriorityRadio
                  checked={field.value === "Good to Have"}
                  name={`${namePrefix}-importance-${index}`}
                  onChange={(value) => field.onChange(value)}
                  value="Good to Have"
                />
              </div>
              {!!importanceError && (
                <p className="mt-1 font-medium text-danger-600 text-xs">
                  {importanceError}
                </p>
              )}
            </>
          )}
        />
      </div>
    </div>
  );
};

export interface SkillItemComponentProps {
  control: Control<CriteriaFormData>;
  fieldArrayName: keyof CriteriaFormData;
  index: number;
  namePrefix: string;
  fieldError?: FieldErrors<CriteriaFormData>[keyof CriteriaFormData];
  onDelete: (index: number) => void;
  isDeleting?: boolean;
}
