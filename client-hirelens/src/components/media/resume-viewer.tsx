import { Upload } from "lucide-react";
import type React from "react";
import { FilePreviewModal } from "@/components/overlays/file-preview-modal";
import { PrimaryButton } from "@/components/primitives/primary-button";
import { FilePicker } from "@/components/primitives/ui-kit";
import type { UploadedFile } from "@/types/candidate-profile";
import { RESUME_ACCEPT } from "@/utils/file/upload";
import { useCandidateUploadedFiles } from "../../hooks/flow/candidate-uploaded-files";
import { ResumeViewerFileRow } from "./resume-viewer-file-row";

interface CandidateUploadedFilesProps {
  candidateId: string | null;
  files: UploadedFile[];
  onFilesChange: (files: UploadedFile[]) => void;
}

export const CandidateUploadedFiles: React.FC<CandidateUploadedFilesProps> = ({
  candidateId,
  files,
  onFilesChange,
}) => {
  const {
    deletingFileId,
    handleDeleteFile,
    handleFilesSelected,
    isUploading,
    previewFile,
    setPreviewFile,
    uploadError,
  } = useCandidateUploadedFiles({ candidateId, files, onFilesChange });

  return (
    <div className="mt-4 mb-4 rounded-xl border border-border bg-white p-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-semibold text-fg text-sm">Uploaded Files</h3>
        <FilePicker
          accept={RESUME_ACCEPT}
          multiple
          onChange={(event) => {
            handleFilesSelected(event);
          }}
        >
          {({ openPicker }) => (
            <PrimaryButton
              disabled={!candidateId}
              isLoading={isUploading}
              loadingText="Uploading..."
              onClick={openPicker}
              size="sm"
            >
              <Upload className="h-4 w-4" />
              <span>Upload Files</span>
            </PrimaryButton>
          )}
        </FilePicker>
      </div>

      {uploadError && (
        <p className="mt-3 text-danger-600 text-sm">{uploadError}</p>
      )}

      {files.length === 0 ? (
        <p className="mt-3 text-fg-muted text-sm">No files uploaded yet</p>
      ) : (
        <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {files.map((file) => (
            <ResumeViewerFileRow
              file={file}
              isDeleting={deletingFileId === file._id}
              key={file._id || file.url}
              onDelete={(target) => {
                handleDeleteFile(target);
              }}
              onPreview={setPreviewFile}
            />
          ))}
        </ul>
      )}

      {previewFile ? (
        <FilePreviewModal
          file={previewFile}
          onClose={() => setPreviewFile(null)}
        />
      ) : null}
    </div>
  );
};
