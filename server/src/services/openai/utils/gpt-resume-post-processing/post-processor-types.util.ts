export interface Timeline {
  Start: string | null;
  End: string | null;
}

interface Location {
  city: string | null;
  state?: string | null;
  country: string | null;
}

export interface WorkExperienceItem {
  ID?: number;
  Timeline: Timeline | null;
  Title: string | null;
  Company: string | null;
  Location: Location | null;
  Skills: string[];
  Type: string | null;
  Description: string[];
  Duration?: { years: number; month: number } | string | null;
}

export interface ProjectItem {
  ID?: number;
  Timeline: Timeline | null;
  Title: string | null;
  Client: string | null;
  Company: string | null;
  Url: string | null;
  Role: string | null;
  Location: string | null;
  Skills: string[];
  Description: string[];
  Duration?: { years: number; month: number } | string | null;
}

export interface EducationItem {
  ID?: number;
  College: string | null;
  Degree: string | null;
  Course: string | null;
  Location?: Location | null;
  Timeline: Timeline | null;
  CGPA: string | null;
  Duration?: { years: number; month: number } | null;
}

interface CertificateItem {
  name: string | null;
  date: string | null;
  url: string | null;
}

interface CandidateOverall {
  Skills: string[];
  LookingFor: string | null;
  Hobbies: string[];
  SpokenLanguages: string[];
  Extracurriculars: string[];
  Awards: string[];
  Achievements: string[];
  Certificates: CertificateItem[];
}

interface MiscOtherDetail {
  key: string;
  values: string[];
}

export interface Misc {
  Location?: string | null;
  Personal?: string[] | null;
  CareerBreak?: string[] | null;
  OtherDetails?: MiscOtherDetail[] | null;
}

export interface ParsedResume {
  resume: {
    About: {
      Name: string | null;
      Mobile: string[];
      Email: string | null;
      Linkedin: string | null;
      About: string | null;
      TotalWorkExperience?: {
        years: number;
        month: number;
      } | null;
      TotalInternshipExperience?: {
        years: number;
        month: number;
      } | null;
    } | null;
    WorkExperience: WorkExperienceItem[];
    Internships: WorkExperienceItem[];
    Projects: ProjectItem[];
    Education: EducationItem[];
    Publications: string[];
    CandidateOverall: CandidateOverall | null;
    Weblinks: Record<string, string | null | undefined> | null | undefined;
    Misc: Misc | null | undefined;
  };
}

export interface HasIdAndTimeline {
  ID?: number;
  Timeline?: Timeline | null;
  Duration?: { years: number; month: number } | string | null;
  Description?: string[];
}
