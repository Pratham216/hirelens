export const pdfLayoutStyles = {
  page: {
    flexDirection: "column" as const,
    backgroundColor: "#F8FAFC",
    padding: 20,
    fontSize: 11,
    fontFamily: "Helvetica",
    minHeight: "100vh",
    lineHeight: 1.4,
  },
  header: {
    marginBottom: 10,
  },
  companyLogoContainer: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    justifyContent: "flex-end" as const,
    marginBottom: 10,
  },
  companyLogo: {
    width: 25,
    height: 25,
    marginRight: 8,
  },
  titleContainer: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    justifyContent: "center" as const,
    marginBottom: 8,
  },
  subtitleContainer: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  incomingContainer: {
    backgroundColor: "#DCFCE7",
  },
  uploadedContainer: {
    backgroundColor: "#FFF0E5",
  },
  separatorLine: {
    height: 1,
    backgroundColor: "#E5E7EB",
    width: "100%",
    marginTop: 3,
  },
  basicInfoContainer: {
    flexDirection: "row" as const,
    justifyContent: "space-between" as const,
    marginBottom: 0,
    padding: 8,
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
  },
  basicInfoLeft: {
    flex: 1.8,
    marginRight: 15,
    width: "100%",
  },
  basicInfoRight: {
    flex: 1.1,
    marginLeft: 15,
    alignSelf: "flex-start" as const,
  },
  statRow: {
    flexDirection: "row" as const,
    justifyContent: "flex-start" as const,
    alignItems: "center" as const,
    marginBottom: 4,
    paddingVertical: 2,
    paddingHorizontal: 6,
    backgroundColor: "#F8FAFC",
    borderRadius: 4,
  },
  pageBreak: {
    marginTop: 20,
    pageBreakBefore: "always" as const,
  },
  avoidPageBreak: {
    pageBreakInside: "avoid" as const,
  },
  section: {
    marginBottom: 15,
    backgroundColor: "#FFFFFF",
    padding: 15,
    borderRadius: 8,
  },
};
