import type React from "react";
import type { TiptapEditorHeight } from "@/components/content/tiptap-editor";
import { TiptapEditor } from "@/components/content/tiptap-editor";
import { InlineLoading } from "@/components/feedback/inline-loading";
import { JD_UPLOAD_LOADING_MESSAGES } from "@/constants/jd-upload-loading-messages";

export interface JobDescriptionEditorProps {
  content: string;
  onChange: (content: string) => void;
  error?: string;
  height?: TiptapEditorHeight;
  placeholder?: string;
  isAnalyzing?: boolean;
  readOnly?: boolean;
}

export const JobDescriptionEditor: React.FC<JobDescriptionEditorProps> = ({
  content,
  onChange,
  error,
  height = "500px",
  placeholder = "Enter your job description here...",
  isAnalyzing = false,
  readOnly = false,
}) => (
  <div className="">
    <label
      className="mt-4 mb-4 block font-semibold text-black text-xl"
      htmlFor="job-description-editor"
    >
      Job Description{" "}
      <span aria-hidden="true" className="text-danger-600">
        *
      </span>
    </label>
    {isAnalyzing ? (
      <InlineLoading
        className="min-h-125"
        loading={isAnalyzing}
        texts={JD_UPLOAD_LOADING_MESSAGES}
      />
    ) : (
      <fieldset
        aria-describedby={error ? "job-description-error" : undefined}
        aria-label="Job Description, required"
        id="job-description-editor"
      >
        <TiptapEditor
          compactJDPreview={true}
          compactSpacing={true}
          content={content}
          height={height}
          onChange={onChange}
          placeholder={placeholder}
          readOnly={readOnly}
        />
      </fieldset>
    )}
    {!!error && (
      <p
        className="ml-2 text-danger-600 text-sm"
        id="job-description-error"
        role="alert"
      >
        {error}
      </p>
    )}
  </div>
);
