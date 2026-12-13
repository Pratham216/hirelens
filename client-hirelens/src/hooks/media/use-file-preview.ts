import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/api/query-keys";
import { getFileViewLink } from "@/services/file-view.service";

interface UseProxiedFileIframeSrcResult {
  src: string | undefined;
  isLoading: boolean;
  error: string | null;
  downloadUrl: string | undefined;
}

export function useProxiedFileIframeSrc(
  fileUrl: string | null | undefined
): UseProxiedFileIframeSrcResult {
  const trimmed = fileUrl?.trim() ?? "";
  const linkQuery = useQuery({
    queryKey: queryKeys.files.viewLink(trimmed),
    queryFn: () => getFileViewLink(trimmed),
    enabled: trimmed.length > 0,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
  const link = linkQuery.data;
  const failed = link?.conversion === "failed";
  let error: string | null = null;
  if (failed) {
    error =
      "Preview is unavailable for this file. Download the original to view it.";
  } else if (linkQuery.error) {
    error = "Unable to preview this file.";
  }
  return {
    src: failed ? undefined : link?.url,
    isLoading: linkQuery.isFetching,
    error,
    downloadUrl: failed ? link?.url : undefined,
  };
}
