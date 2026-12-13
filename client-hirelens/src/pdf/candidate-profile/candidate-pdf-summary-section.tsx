import { Text, View } from "@react-pdf/renderer";
import { pdfStyles } from "@/pdf/candidate-profile/pdf-styles";
import type { CandidateData } from "@/types/candidate-profile";

interface CandidateSummarySectionProps {
  summary: CandidateData["summary"] | undefined;
}

export function CandidateSummarySection({
  summary,
}: CandidateSummarySectionProps) {
  if (Array.isArray(summary)) {
    const summaryHeader = summary.at(-1) || "Not Available";
    const listItems = summary.length > 1 ? summary.slice(0, -1) : [];
    const itemOccurrences = new Map<string, number>();

    return (
      <>
        <Text style={pdfStyles.summaryText}>{summaryHeader}</Text>
        <View style={pdfStyles.summaryList}>
          {listItems.map((item: string) => {
            const occurrence = (itemOccurrences.get(item) ?? 0) + 1;
            itemOccurrences.set(item, occurrence);
            return (
              <Text
                key={`${item}:${occurrence}`}
                style={pdfStyles.summaryListItem}
              >
                • {item}
              </Text>
            );
          })}
        </View>
      </>
    );
  }

  return (
    <Text style={pdfStyles.summaryText}>{summary || "Not Available"}</Text>
  );
}
