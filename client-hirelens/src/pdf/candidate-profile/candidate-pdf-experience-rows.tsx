import { Text, View } from "@react-pdf/renderer";
import { pdfStyles } from "@/pdf/candidate-profile/pdf-styles";
import type { CandidateData } from "@/types/candidate-profile";
import { resolveWorkExperienceDuration } from "@/utils/map/job-adapters";

export function CandidatePdfExperienceRows({
  candidateData,
}: {
  candidateData: CandidateData;
}) {
  const { years: ftYears, months: ftMonths } =
    resolveWorkExperienceDuration(candidateData);
  const internExp =
    candidateData?.resumeParsedData?.resume?.About?.TotalInternshipExperience;
  const internYears = internExp?.years || 0;
  const internMonths = internExp?.month || 0;

  return (
    <>
      <View style={pdfStyles.statRow}>
        <Text style={pdfStyles.statLabel}>Full-Time Exp</Text>
        <Text style={pdfStyles.statValue}>
          {ftYears} Year(s) {ftMonths} Month(s)
        </Text>
      </View>
      <View style={pdfStyles.statRow}>
        <Text style={pdfStyles.statLabel}>Internship Exp</Text>
        <Text style={pdfStyles.statValue}>
          {internYears} Year(s) {internMonths} Month(s)
        </Text>
      </View>
    </>
  );
}
