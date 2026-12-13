import { useMemo } from "react";

const HTML_TAG_REGEX = /<[^>]*>/g;

export const useShouldShowBlurred = (
  jdHtml: string,
  isAnalyzing: boolean,
  storeJdHtml: string
) => {
  return useMemo(() => {
    const htmlContent = jdHtml || storeJdHtml || "";
    const trimmed = htmlContent.trim();
    const textContent = trimmed.replace(HTML_TAG_REGEX, "").trim();
    const isEmpty =
      !trimmed ||
      trimmed === "" ||
      trimmed === "<p></p>" ||
      trimmed === "<p><br></p>" ||
      textContent === "";

    return isEmpty && !isAnalyzing;
  }, [jdHtml, isAnalyzing, storeJdHtml]);
};
