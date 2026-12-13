import { z } from "zod";

const EntryLocationSchema = z.object({
  city: z.string().nullable(),
  state: z.string().nullish(),
  country: z.string().nullable(),
});

export const GPTResumeSchema = z.object({
  resume: z.object({
    About: z
      .object({
        Name: z.string().nullable(),
        Mobile: z.array(z.string()),
        Email: z.string().nullable(),
        Linkedin: z.string().nullable(),
        About: z.string().nullable(),
      })
      .nullable(),
    WorkExperience: z.array(
      z.object({
        Timeline: z
          .object({
            Start: z.string().nullable(),
            End: z.string().nullable(),
          })
          .nullable(),
        Title: z.string().nullable(),
        Company: z.string().nullable(),
        Location: EntryLocationSchema.nullable(),
        Skills: z.array(z.string()),
        Type: z.string().nullable(),
        Description: z.array(z.string()),
      })
    ),
    Internships: z.array(
      z.object({
        Timeline: z
          .object({
            Start: z.string().nullable(),
            End: z.string().nullable(),
          })
          .nullable(),
        Title: z.string().nullable(),
        Company: z.string().nullable(),
        Location: EntryLocationSchema.nullable(),
        Skills: z.array(z.string()),
        Type: z.string().nullable(),
        Description: z.array(z.string()),
      })
    ),
    Projects: z.array(
      z.object({
        Title: z.string().nullable(),
        Client: z.string().nullable(),
        Company: z.string().nullable(),
        Url: z.string().nullable(),
        Role: z.string().nullable(),
        Location: z.string().nullable(),
        Skills: z.array(z.string()),
        Timeline: z
          .object({
            Start: z.string().nullable(),
            End: z.string().nullable(),
          })
          .nullable(),
        Description: z.array(z.string()),
      })
    ),
    Publications: z.array(z.string()),
    Education: z.array(
      z.object({
        College: z.string().nullable(),
        Degree: z.string().nullable(),
        Course: z.string().nullable(),
        Location: EntryLocationSchema.nullish().default(null),
        Timeline: z
          .object({
            Start: z.string().nullable(),
            End: z.string().nullable(),
          })
          .nullable(),
        CGPA: z.string().nullable(),
      })
    ),
    CandidateOverall: z
      .object({
        Skills: z.array(z.string()),
        LookingFor: z.string().nullable(),
        Hobbies: z.array(z.string()),
        SpokenLanguages: z.array(z.string()),
        Extracurriculars: z.array(z.string()),
        Awards: z.array(z.string()),
        Achievements: z.array(z.string()),
        Certificates: z.array(
          z.object({
            name: z.string().nullable(),
            date: z.string().nullable(),
            url: z.string().nullable(),
          })
        ),
      })
      .nullable(),

    Weblinks: z
      .object({
        LinkedIn: z.string().nullish(),
        GitHub: z.string().nullish(),
        Portfolio: z.string().nullish(),
      })
      .nullish()
      .default(null),
    Misc: z
      .object({
        Location: z.string().nullish(),
        Personal: z.array(z.string()).nullish(),
        CareerBreak: z.array(z.string()).nullish(),

        OtherDetails: z
          .array(
            z.object({
              key: z.string(),
              values: z.array(z.string()),
            })
          )
          .nullish(),
      })
      .nullish()
      .default(null),
  }),
});
