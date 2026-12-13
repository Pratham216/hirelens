import { apiClient } from "@/api/client/api-client";
import { uploadFileToS3 } from "@/services/s3-upload.service";
import type {
  JDAnalysisData,
  JDAnalysisParams,
  JDAnalysisResponse,
} from "@/types/jd-upload";

export const analyzeJDWithFile = async (
  params: JDAnalysisParams
): Promise<JDAnalysisData> => {
  let fileUrl: string | undefined;

  if (params.file) {
    fileUrl = await uploadFileToS3({
      file: params.file,
    });
  }

  const requestBody: Record<string, unknown> = {};

  if (params.jdHtml) {
    requestBody.jdHtml = params.jdHtml;
  }
  if (params.jobTitle) {
    requestBody.jobTitle = params.jobTitle;
  }
  if (params.minExperience) {
    requestBody.minExperience = params.minExperience;
  }
  if (params.maxExperience) {
    requestBody.maxExperience = params.maxExperience;
  }
  if (params.experience) {
    requestBody.experience = params.experience;
  }
  if (params.minSalary) {
    requestBody.minSalary = params.minSalary;
  }
  if (params.maxSalary) {
    requestBody.maxSalary = params.maxSalary;
  }
  if (params.salary) {
    requestBody.salary = params.salary;
  }
  if (params.shouldSalaryVisible !== undefined) {
    requestBody.shouldSalaryVisible = params.shouldSalaryVisible;
  }
  if (params.jobDescription) {
    requestBody.jobDescription = params.jobDescription;
  }
  if (fileUrl) {
    requestBody.fileUrl = fileUrl;
  }

  const response = await apiClient.post<JDAnalysisResponse>(
    "/onboarding/getAiDataByJd",
    requestBody
  );

  return response.data.data;
};
