import { findJobApplicationDocById } from "@queries/job-application.queries";
import type { CVGradingLike } from "../../../types/openai-services-cv-grading-like.type";
import type { OpenAIClient } from "../../external/adapters/openai-external.adapter";
import { zodResponseFormat } from "../../external/adapters/openai-external.adapter";
import { CVSummaryResponse } from "../schemas/cv-rating.schema";

export const generateSummaryBackground = async (
  openai: OpenAIClient,
  finalCVGrading: CVGradingLike | null | undefined,
  job_application_id: string
): Promise<{ summary?: string[] | string | null } | null> => {
  const jobApplicationDetail =
    await findJobApplicationDocById(job_application_id).exec();

  const existingSummary =
    jobApplicationDetail?.cvGrading?.profile_details?.summary;
  if (
    existingSummary &&
    Array.isArray(existingSummary) &&
    existingSummary.length > 0
  ) {
    const firstSummary = existingSummary[0];
    if (
      firstSummary &&
      !firstSummary.includes("Initial CV analysis completed")
    ) {
      return { summary: existingSummary };
    }
  }

  const summaryCompletion = await openai.chat.completions.parse({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: "Summarize the candidate profile." },
      {
        role: "assistant",
        content: `---CV RATING--- : \n\n${JSON.stringify(finalCVGrading)}`,
      },
      {
        role: "user",
        content: `Summarize the candidate profile based on ---CV RATING---.
            The summary provides an evaluation of the candidate's CV in alignment with the Point-Based Grading System across Experience, Technical Skills, and Soft Skills, with a focus on matches and mismatches.

          Format: 50-70 words summarizing the candidate's alignment with the JD.

          Experience: Provide a concise summary of the candidate's experience. Clearly outline what the candidate has and what they lack without referring to priorities. (STRICT WORD LIMIT:  15-25 words)
          For example:
        "Palak has 2 years of full-time experience, with hands-on expertise in integrating and maintaining software systems and working in startups. However, she falls short of the required 3-4 years of full-stack development experience."

        Technical Skills: Summarize the candidate's proficiency in key technical skills relevant to the JD. Highlight strengths and briefly mention gaps, avoiding prioritization language. (STRICT WORD LIMIT:  15-25 words)
        For example:
        "Palak demonstrates strong expertise in JavaScript, Node.js, and MongoDB, and is proficient in HTML, CSS, and Agile methodologies. However, there is limited evidence of hands-on experience with Git and cloud platforms."

        Soft Skills: Provide an overview of the candidate's soft skills, emphasizing strengths and mentioning any evident gaps. (STRICT WORD LIMIT:  15-25 words)
        For example:
        "Palak showcases strong analytical, problem-solving, and collaboration skills, aligning well with the role's requirements." 
        
        Overall: A neutral overview of the strongest evidence and the most important gaps against the JD. Do NOT say whether the candidate is a fit, and do NOT recommend hiring, shortlisting, rejecting or ranking. HireLens is decision support only; the HR user decides. (STRICT word limit: 35-40 words)

        Return the items in this order: Experience, Technical Skills, Soft Skills, Overall.`,
      },
    ],
    response_format: zodResponseFormat(CVSummaryResponse, "cvSummary"),
    temperature: 0.5,
    max_tokens: 2000,
  });

  return summaryCompletion.choices[0].message.parsed;
};
