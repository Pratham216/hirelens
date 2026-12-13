import { StyleSheet } from "@react-pdf/renderer";
import { pdfLayoutStyles } from "@/pdf/candidate-profile/pdf-layout-styles";
import { pdfSectionStyles } from "@/pdf/candidate-profile/pdf-section-styles";
import { pdfTextStyles } from "@/pdf/candidate-profile/pdf-text-styles";

export const pdfStyles = StyleSheet.create({
  ...pdfLayoutStyles,
  ...pdfTextStyles,
  ...pdfSectionStyles,
});
