import { ArrowRight } from "lucide-react";
import type React from "react";
import type { useForm } from "react-hook-form";
import { JobDescriptionEditor } from "@/components/forms/job-description-editor";
import { FileUpload } from "@/components/media/file-upload";
import type { JDFormData } from "@/schemas/jd-upload-jd-form-schema";
import type { JDAnalysisData } from "@/types/jd-upload";

interface JdEditorSectionProps {
  shouldShowBlurred: boolean;
  editMode: boolean;
  isSubmitted: boolean;
  isAnalyzing: boolean;
  errors: ReturnType<typeof useForm<JDFormData>>["formState"]["errors"];
  jdHtml: string;
  onSubmit: () => void;
  onEditorChange: (content: string) => void;
  onFileUpload: (file: File) => void;
  onFileSelected?: (file: File) => void;
  onAnalysisSuccess: (data: JDAnalysisData) => void;
  onAnalysisError: (error: unknown) => void;
  onLoadingChange: (value: boolean) => void;
}

export const JdEditorSection: React.FC<JdEditorSectionProps> = ({
  shouldShowBlurred,
  editMode,
  isSubmitted,
  isAnalyzing,
  errors,
  jdHtml,
  onSubmit,
  onEditorChange,
  onFileUpload,
  onFileSelected,
  onAnalysisSuccess,
  onAnalysisError,
  onLoadingChange,
}) => (
  <div className="flex flex-col">
    {shouldShowBlurred ? (
      <FileUpload
        accept="*/*"
        centered={true}
        disabled={editMode || isAnalyzing}
        error={isSubmitted ? errors.jdHtml?.message : undefined}
        label="Upload job description"
        onAnalysisError={onAnalysisError}
        onAnalysisSuccess={onAnalysisSuccess}
        onFileSelected={onFileSelected}
        onFileUpload={onFileUpload}
        onLoadingChange={onLoadingChange}
      />
    ) : (
      <>
        <FileUpload
          accept="*/*"
          disabled={editMode || isAnalyzing}
          error={errors.uploadedFile?.message}
          label="Upload job description"
          onAnalysisError={onAnalysisError}
          onAnalysisSuccess={onAnalysisSuccess}
          onFileSelected={onFileSelected}
          onFileUpload={onFileUpload}
          onLoadingChange={onLoadingChange}
        />
        <div className="overflow-hidden rounded-xl border border-border">
          <JobDescriptionEditor
            content={jdHtml || ""}
            height="500px"
            isAnalyzing={isAnalyzing}
            onChange={onEditorChange}
            placeholder="Enter your job description here..."
            readOnly={false}
          />
        </div>
      </>
    )}
    <div className="mt-6 flex justify-end border-border border-t pt-5">
      <button
        className="group inline-flex h-11 items-center gap-2 rounded-lg bg-brand-600 px-6 font-semibold text-sm text-white shadow-sm hover:bg-brand-700"
        onClick={onSubmit}
        type="button"
      >
        Continue
        <ArrowRight
          aria-hidden="true"
          className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
        />
      </button>
    </div>
  </div>
);
