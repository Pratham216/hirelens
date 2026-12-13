import type React from "react";
import { uploadFileToS3 } from "@/services/s3-upload.service";
import type { GradingProgressMap, UploadProgress } from "@/types/job";

export async function uploadFileToS3WithProgress(options: {
  file: File;
  attempt: number;
  setUploadProgress: React.Dispatch<React.SetStateAction<UploadProgress>>;
  setGradingProgressMap?: React.Dispatch<
    React.SetStateAction<GradingProgressMap>
  >;
}): Promise<string> {
  const { file, setUploadProgress, setGradingProgressMap } = options;

  let lastReportedProgress = 0;

  const s3Url = await uploadFileToS3({
    file,
    onProgress: (progress) => {
      const scaledProgress = Math.round((progress * 40) / 100);

      let snappedProgress = 0;
      if (scaledProgress >= 40) {
        snappedProgress = 40;
      } else if (scaledProgress >= 20) {
        snappedProgress = 20;
      }

      if (snappedProgress > lastReportedProgress) {
        lastReportedProgress = snappedProgress;
        setUploadProgress((prev) => ({
          ...prev,
          [file.name]: snappedProgress,
        }));
        if (setGradingProgressMap) {
          setGradingProgressMap((prev) => ({
            ...prev,
            [file.name]: {
              ...prev[file.name],
              progress: snappedProgress,
              done: false,
            },
          }));
        }
      }
    },
  });

  return s3Url;
}
