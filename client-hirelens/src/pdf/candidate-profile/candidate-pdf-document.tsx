import { Document, Image, Page, Text, View } from "@react-pdf/renderer";
import type React from "react";
import { CandidatePdfExperienceRows } from "@/pdf/candidate-profile/candidate-pdf-experience-rows";
import { getCandidateStatus } from "@/pdf/candidate-profile/candidate-pdf-status.util";
import { CandidateSummarySection } from "@/pdf/candidate-profile/candidate-pdf-summary-section";
import { pdfStyles } from "@/pdf/candidate-profile/pdf-styles";
import { renderSkillCategory } from "@/pdf/candidate-profile/render-skill-category";
import type { CandidateData } from "@/types/candidate-profile";

interface CandidatePDFDocumentProps {
  candidateData: CandidateData;
  resumeContent: string;
}

const CandidatePDFDocument: React.FC<CandidatePDFDocumentProps> = ({
  candidateData,
  resumeContent: _resumeContent,
}) => {
  const candidateStatus = getCandidateStatus({
    isBulkUploadApplication: candidateData?.isBulkUploadApplication,
    sourcedFrom: candidateData?.sourcedFrom,
    isImported: candidateData?.isImported,
  });

  return (
    <Document>
      <Page size="A4" style={pdfStyles.page}>
        <View style={pdfStyles.header}>
          <View style={pdfStyles.companyLogoContainer}>
            <Image src="/hirelens-logo.png" style={pdfStyles.companyLogo} />
            <Text style={pdfStyles.companyName}>HireLens</Text>
          </View>

          <View style={pdfStyles.titleContainer}>
            <Text style={pdfStyles.mainTitle}>Candidate Report Card</Text>
            <View
              style={[
                pdfStyles.subtitleContainer,
                candidateStatus.containerStyle,
              ]}
            >
              <Text style={[pdfStyles.subtitle, candidateStatus.textStyle]}>
                {candidateStatus.label}
              </Text>
            </View>
          </View>

          <View style={pdfStyles.separatorLine} />
        </View>

        <View style={pdfStyles.basicInfoContainer}>
          <View style={pdfStyles.basicInfoLeft}>
            <View style={pdfStyles.nameRow}>
              <Text style={pdfStyles.candidateName}>
                {candidateData?.name || "N/A"}
              </Text>
              <Text style={pdfStyles.contactInfo}>
                {candidateData?.mobile || "N/A"}
              </Text>
              <Text style={pdfStyles.contactInfo}>
                {candidateData?.email || "N/A"}
              </Text>
              <Text style={pdfStyles.applyDate}>
                Applied on: {candidateData?.applyOn || "N/A"}
              </Text>
            </View>
          </View>

          <View style={pdfStyles.basicInfoRight}>
            <View style={pdfStyles.statRow}>
              <Text style={pdfStyles.statLabel}>AI Resume Score</Text>
              <Text style={pdfStyles.statValue}>
                {candidateData?.aiScore || 0}/100
              </Text>
            </View>
            <CandidatePdfExperienceRows candidateData={candidateData} />
          </View>
        </View>

        {(candidateData?.formattedExperience ||
          candidateData?.formattedEducation) && (
          <View style={pdfStyles.experienceEducationContainer}>
            {candidateData?.formattedExperience && (
              <Text style={pdfStyles.experienceEducationText}>
                <Text style={pdfStyles.experienceEducationLabel}>
                  Experience:{" "}
                </Text>
                {candidateData.formattedExperience}
              </Text>
            )}
            {candidateData?.formattedEducation && (
              <Text style={pdfStyles.experienceEducationText}>
                <Text style={pdfStyles.experienceEducationLabel}>
                  Education:{" "}
                </Text>
                {candidateData.formattedEducation}
              </Text>
            )}
          </View>
        )}

        {renderSkillCategory("Must Have Skills", candidateData?.experience)}
        {renderSkillCategory("Important Skills", candidateData?.technical)}
        {renderSkillCategory("Good To Have Skills", candidateData?.softSkills)}
      </Page>

      <Page size="A4" style={[pdfStyles.page, pdfStyles.pageBreak]}>
        <View style={[pdfStyles.summary, pdfStyles.pageBreak]}>
          <Text style={pdfStyles.sectionTitle}>Candidate Summary</Text>
          <CandidateSummarySection summary={candidateData?.summary} />
        </View>
      </Page>
    </Document>
  );
};

export default CandidatePDFDocument;
