import { pdfStyles } from "@/pdf/candidate-profile/pdf-styles";

export function getCandidateStatus(options: {
  isBulkUploadApplication?: boolean;
  sourcedFrom?: string | null;
  isImported?: boolean;
}): {
  label: string;
  containerStyle:
    | typeof pdfStyles.uploadedContainer
    | typeof pdfStyles.incomingContainer;
  textStyle: typeof pdfStyles.uploadedText | typeof pdfStyles.incomingText;
} {
  const isImport =
    options.isImported === true || options.sourcedFrom === "Job Import";

  // Only two sources exist: imported from another job, or uploaded.
  const label = isImport ? "Imported" : "Uploaded";

  if (isImport || !options.isBulkUploadApplication) {
    return {
      label,
      containerStyle: pdfStyles.incomingContainer,
      textStyle: pdfStyles.incomingText,
    };
  }

  return {
    label,
    containerStyle: pdfStyles.uploadedContainer,
    textStyle: pdfStyles.uploadedText,
  };
}
