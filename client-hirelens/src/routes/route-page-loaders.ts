export const loadCronDashboard = () =>
  import("@/pages/admin/cron-dashboard/cron-dashboard");
export const loadChatPage = () => import("@/pages/chat/chat-page");
export const loadDashboard = () => import("@/pages/dashboard/dashboard");
export const loadShortlistedDashboard = () =>
  import("@/pages/shortlisted-dashboard/shortlisted-dashboard");
export const loadFinalPreview = () =>
  import("@/pages/final-preview/final-preview");
export const loadForgotPassword = () =>
  import("@/pages/forgot-password/forgot-password");
export const loadScreeningCriteria = () =>
  import("@/pages/screening-criteria/screening-criteria");
export const loadJdUpload = () => import("@/pages/jd-upload/jd-upload");
export const loadJobMoreDetails = () =>
  import("@/pages/job-more-details/job-more-details");
export const loadJobs = () => import("@/pages/jobs/jobs");
export const loadLandingPage = () =>
  import("@/pages/landing-page/landing-page");
export const loadNewPassword = () =>
  import("@/pages/new-password/new-password");
export const loadNotFoundPage = () =>
  import("@/pages/not-found/not-found-page");
export const loadOtpPage = () => import("@/pages/otp-page/otp-page");
export const loadHomePage = () => import("@/pages/home/home-page");
export const loadPrivacyPage = () =>
  import("@/pages/legal/legal-page").then((m) => ({ default: m.PrivacyPage }));
export const loadTermsPage = () =>
  import("@/pages/legal/legal-page").then((m) => ({ default: m.TermsPage }));
export const loadSignIn = () => import("@/pages/sign-in/sign-in");
export const loadTalentPool = () => import("@/pages/talent-pool/talent-pool");
