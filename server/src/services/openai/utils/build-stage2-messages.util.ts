import type { ChatMessage } from "../../../types/openai-services-chat-message.type";

import { parsePreviousStageOutput } from "./parse-previous-stage-output.util";

export function buildStage2Messages(previousContent: string[]): ChatMessage[] {
  const assistantProcessorMessage = parsePreviousStageOutput(previousContent);

  assistantProcessorMessage.JD = undefined;
  assistantProcessorMessage.JD = null;

  return [
    {
      role: "system",
      content: `Ideal Candidate Profile:
        Create a crisp, structured profile in three bullet points summarizing the priorities:
        1. **Experience**: Summarize high-priority experience as "essential." Mention medium-priority experience as "Preferred" Mention low-priority experience as "adds value or a bonus." (STRICT WORD LIMIT:  50-60 words)
        2. **Technical Skills**: Highlight high-priority technical skills/tools as "strong proficiency in." Mention medium-priority skills/tools as "expertise in." Mention low-priority skills/tools as "familiarity with" or "advantageous." (STRICT WORD LIMIT:  50-60 words)
        3. **Education & Soft Skills**: Summarize high-priority education or soft skills as "essential." Mention medium-priority education/soft skills as "preferred." Mention low-priority education/soft skills as "an added advantage." (STRICT WORD LIMIT:  50-60 words)

        Example Ideal Candidate Output:
        1. Experience: The ideal candidate has 3-4 years of full-time experience in full-stack development, particularly with open-source technologies or the Java stack. Experience in startups or the education sector is preferred, with knowledge of integrating and maintaining multiple software systems as a bonus.
        2. Technical Skills: The candidate demonstrates strong proficiency in JavaScript, Node.js, Express, and Java Spring, along with proficiency in MongoDB, Git, AWS, and DevOps practices. Familiarity with MySQL, Agile methodologies, and additional tools like React, Angular, HTML, and CSS is advantageous.
        3. Education & Soft Skills: A Bachelor's degree in Computer Science or related fields is preferred, with Tier 1 College graduates being an added advantage. Strong collaboration, communication, and problem-solving skills are essential for success in this role.
`,
    },
    { role: "assistant", content: JSON.stringify(assistantProcessorMessage) },
    {
      role: "user",
      content:
        "Based on the analysis, create an ideal candidate profile. Remember that include all the Very Important, Important, Good to Have priorities of HR . if empty give empty and please give precise answer \n Also give summary of the ideal candidate profile that candidate can read and understand if the role matches with his/her experience. These sentences Should include **only and every** very important experience pointers and Very important technical skills pointers in summary.",
    },
  ];
}
