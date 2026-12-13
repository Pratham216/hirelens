import { HIRING_STAGES } from "@hirelens/contracts/hiring-stages";
import { useNavigate } from "react-router-dom";
import { StageDashboardPage } from "@/components/data-display/stage-dashboard";
import { paths } from "@/routes/route-paths";

const SHORTLISTED_STAGES = [HIRING_STAGES.SHORTLISTED];

export default function ShortlistedDashboard() {
  const navigate = useNavigate();
  return (
    <StageDashboardPage
      isGroupStage={(stage) => stage === HIRING_STAGES.SHORTLISTED}
      onJobClick={(jobId) => navigate(paths.jobDetailPage(jobId))}
      stages={SHORTLISTED_STAGES}
      title="Shortlisted"
      viewType="shortlisted"
    />
  );
}
