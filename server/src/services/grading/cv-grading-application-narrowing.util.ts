import { collectLinkedinCandidates } from "../../utils/resolve-parsed-resume-fields.util";
import { firstLinkedinUrl } from "../../utils/resolve-root-linkedin.util";

export const firstLinkedinFromContent = (
  contentItem: Record<string, unknown>
): string | null => firstLinkedinUrl(...collectLinkedinCandidates(contentItem));
