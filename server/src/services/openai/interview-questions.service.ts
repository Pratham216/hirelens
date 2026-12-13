import { z } from "zod";
import { JobApplication } from "../../model/job-application.model";
import { JobDescription } from "../../model/job-description.model";
import { assertCandidateProfileJobOwner } from "../../queries/assert-candidate-profile-job-owner.queries";
import { HttpError } from "../../utils/http-error.util";
import { withAbortTimeout } from "../../utils/with-timeout.util";
import {
  openai,
  zodResponseFormat,
} from "../external/adapters/openai-external.adapter";

const MODEL = "gpt-4o-mini";

export const InterviewQuestionsResponse = z.object({
  questions: z
    .array(
      z.object({
        requirement: z
          .string()
          .describe("The job requirement this question checks, copied from the list"),
        focus: z
          .enum(["verify_strength", "probe_gap", "clarify_partial"])
          .describe(
            "verify_strength: confirm a claim the resume makes; probe_gap: the resume does not show it; clarify_partial: the resume shows part of it"
          ),
        question: z.string().describe("The question to ask, in plain spoken English"),
        listen_for: z
          .string()
          .describe("What a strong, specific answer would include, in one sentence"),
      })
    )
    .min(5)
    .max(8),
});

const SYSTEM_PROMPT = `You help an HR interviewer prepare for a first-round interview. You get a job's requirements and, for each one, how the candidate's resume was rated, the evidence quoted from the resume, and what the resume does not show.

Write 5 to 8 interview questions for THIS candidate and THIS job:
- Cover the most important requirements first ("Very Important", then "Important", then "Good to Have").
- For requirements rated Exceeds or Meets, ask the candidate to walk through a specific example from the evidence (what they did, how, and the result), so the interviewer can verify the claim. Mention the project or employer from the evidence when there is one.
- For Partial or Does Not Meet, ask open, fair questions that let the candidate show related experience the resume may have left out. Do not assume they lack it.
- One topic per question. Each question under 40 words, conversational, no jargon lists.
- For each, say in one sentence what a strong, specific answer would include.

Rules:
- Use only the information given. Do not invent projects, employers or numbers.
- Never ask about age, gender, marital status, family, religion, ethnicity, nationality, health, disability or other personal characteristics.
- Do not say whether the candidate should be hired, shortlisted or rejected. The interviewer decides.`;

type Item = {
  skill?: string;
  priority?: string;
  criteria?: string;
  detailed_evidence?: string;
  missing_elements?: string[];
};

const PRIORITY_ORDER: Record<string, number> = {
  "Very Important": 0,
  Important: 1,
  "Good to Have": 2,
};

function buildUserPrompt(jobTitle: string, items: Item[]): string {
  const lines = items
    .filter((item) => item.skill)
    .sort(
      (a, b) =>
        (PRIORITY_ORDER[a.priority ?? ""] ?? 3) -
        (PRIORITY_ORDER[b.priority ?? ""] ?? 3)
    )
    .slice(0, 25)
    .map((item, i) => {
      const evidence = item.detailed_evidence?.trim().slice(0, 500) || "none";
      const missing = (item.missing_elements ?? []).join("; ").slice(0, 300) || "none";
      return `${i + 1}. Requirement: ${item.skill}\n   Priority: ${item.priority ?? "unknown"} | Rating: ${item.criteria ?? "unknown"}\n   Resume evidence: ${evidence}\n   Not shown in resume: ${missing}`;
    });
  return `Job title: ${jobTitle || "not given"}\n\nRequirements and resume assessment:\n${lines.join("\n")}`;
}

export async function generateInterviewQuestions(
  candidateId: string,
  actor: { userId: string; email?: string }
) {
  const notFound = new HttpError("Candidate not found", 404, "CANDIDATE_NOT_FOUND");
  const application = await JobApplication.findById(candidateId)
    .lean<Record<string, unknown>>()
    .catch(() => null);
  if (!application) {
    throw notFound;
  }
  try {
    await assertCandidateProfileJobOwner({
      jobId: application.jobId,
      currentUserId: actor.userId,
    });
  } catch {
    throw notFound;
  }

  const grading = (application.cvGrading ?? {}) as Record<string, Item[] | undefined>;
  const items = [
    ...(grading.experience ?? []),
    ...(grading.technicalSkills ?? []),
    ...(grading.education ?? []),
    ...(grading.softSkills ?? []),
  ];
  if (items.length === 0) {
    throw new HttpError(
      "This candidate hasn't been evaluated yet. Try again once the evaluation finishes.",
      409,
      "NOT_GRADED"
    );
  }

  const job = await JobDescription.findById(application.jobId, "job_title")
    .lean<{ job_title?: string }>()
    .catch(() => null);

  const completion = await withAbortTimeout(
    (signal) =>
      openai.chat.completions.parse(
        {
          model: MODEL,
          temperature: 0.4,
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: buildUserPrompt(job?.job_title ?? "", items) },
          ],
          response_format: zodResponseFormat(
            InterviewQuestionsResponse,
            "interview_questions"
          ),
        },
        { signal }
      ),
    60_000,
    "Interview question generation timed out"
  );
  const parsed = InterviewQuestionsResponse.parse(
    completion.choices[0]?.message?.parsed
  );

  const interviewQuestions = {
    questions: parsed.questions,
    generatedAt: new Date(),
    generatedBy: actor.email ?? actor.userId,
    model: MODEL,
  };
  await JobApplication.updateOne(
    { _id: application._id },
    { $set: { interviewQuestions } }
  );
  return interviewQuestions;
}
