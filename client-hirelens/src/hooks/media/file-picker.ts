import type React from "react";
import type { UploadCvResponses, UploadProgress } from "@/types/job";
import { applyPickedResumeFilesForJobUpload } from "@/utils/file/apply-picked-resume-files";

interface HandleUploadFilesOptions {
  uploadedResumes: File[];
  setUploadedResumes: (files: File[]) => void;
  setUploadPopup: (value: boolean) => void;
  setUploadProgress: React.Dispatch<React.SetStateAction<UploadProgress>>;
  setUploadCvResponses: React.Dispatch<React.SetStateAction<UploadCvResponses>>;
}

export function handleUploadFiles(options: HandleUploadFilesOptions) {
  const {
    uploadedResumes,
    setUploadedResumes,
    setUploadPopup,
    setUploadProgress,
    setUploadCvResponses,
  } = options;
  const input = document.createElement("input");
  input.type = "file";
  input.multiple = true;
  input.accept = ".pdf,.docx";
  input.onchange = (event) => {
    applyPickedResumeFilesForJobUpload({
      event,
      uploadedResumes,
      onAccepted: (accepted) => {
        setUploadedResumes([...uploadedResumes, ...accepted]);
        setUploadPopup(true);
        const updatedProgress: UploadProgress = {};
        for (const file of accepted) {
          updatedProgress[file.name] = 0;
        }
        setUploadProgress(updatedProgress);
        setUploadCvResponses({});
      },
    });
  };
  input.click();
}
