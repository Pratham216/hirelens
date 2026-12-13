/**
 * Local development seed: adds demo jobs and graded demo candidates to an
 * existing account, so the dashboard, job pages and candidate views have data.
 *
 *   pnpm seed:demo                      # pratham@hirelens.com's account
 *   pnpm seed:demo someone@hirelens.com # that account
 *
 * Every person here is fictional (emails on example.com, phone numbers in an
 * unused range). Each candidate gets a small generated resume PDF in the local
 * S3 mock, and a grading whose evidence quotes lines from that resume, scored
 * with the same marks table the real grader uses.
 *
 * Safe to run again: jobs whose title already exists and candidates whose
 * email already exists on that job are skipped. Never run against production.
 */
import "dotenv/config";
import { randomUUID } from "node:crypto";
import mongoose, { type Types } from "mongoose";
import { gradingCriteria } from "../src/constants/grading-criteria";

type Priority = "Very Important" | "Important" | "Good to Have";
type Category = "experience" | "technicalSkills" | "education" | "softSkills";
type Criteria = "Exceeds" | "Meets" | "Partial" | "Does Not Meet";
type Stage = "Sourced" | "Shortlisted" | "Interview" | "Hired" | "Rejected";

interface Requirement {
  cat: Category;
  priority: Priority;
  skill: string;
  short?: string;
}

/**
 * One verdict per requirement, in the job's order. "auto" works out the
 * experience verdict from the candidate's years. Otherwise a letter
 * (E/M/P/N = Exceeds/Meets/Partial/Does Not Meet) followed by the index of the
 * resume line that proves it ("M2"); N needs no line. For education, the
 * evidence is the degree itself, so "M" or "N" alone is enough.
 */
type Verdict = string;

interface CandidateSpec {
  name: string;
  title: string;
  employer: string;
  city: string;
  years: number;
  months: number;
  prevTitle: string;
  prevEmployer: string;
  degree: string;
  college: string;
  skills: string[];
  lines: string[];
  verdicts: Verdict[];
  stage: Stage;
  rejectReason?: string;
  daysAgo: number;
}

interface JobSpec {
  title: string;
  location: string;
  types: string[];
  minExp: number;
  maxExp: number;
  minSalary: string;
  maxSalary: string;
  daysAgo: number;
  summary: string;
  about: string;
  requirements: Requirement[];
  candidates: CandidateSpec[];
}

const STAGE_PATH: Record<Stage, Stage[]> = {
  Sourced: ["Sourced"],
  Shortlisted: ["Sourced", "Shortlisted"],
  Interview: ["Sourced", "Shortlisted", "Interview"],
  Hired: ["Sourced", "Shortlisted", "Interview", "Hired"],
  Rejected: ["Sourced", "Rejected"],
};

const LETTER: Record<string, Criteria> = { E: "Exceeds", M: "Meets", P: "Partial", N: "Does Not Meet" };

// ---------------------------------------------------------------------------
// Data
// ---------------------------------------------------------------------------

const NEW_JOBS: JobSpec[] = [
  {
    title: "Frontend Engineer (React)",
    location: "Bengaluru, India",
    types: ["Full Time", "Hybrid"],
    minExp: 2,
    maxExp: 5,
    minSalary: "₹14,00,000",
    maxSalary: "₹24,00,000",
    daysAgo: 9,
    summary:
      "A frontend engineer with 2-5 years building production React apps in TypeScript, comfortable with state management, accessibility and performance work, who communicates clearly with design and backend teams.",
    about:
      "We are looking for a Frontend Engineer to build fast, accessible screens for our recruiter dashboard. You will work closely with design and backend engineers and own features end to end.",
    requirements: [
      { cat: "experience", priority: "Very Important", skill: "2-5 years of frontend development", short: "2-5 yrs frontend" },
      { cat: "technicalSkills", priority: "Very Important", skill: "React", short: "React" },
      { cat: "technicalSkills", priority: "Very Important", skill: "TypeScript", short: "TypeScript" },
      { cat: "technicalSkills", priority: "Important", skill: "State management (Redux, Zustand or TanStack Query)", short: "State management" },
      { cat: "technicalSkills", priority: "Important", skill: "Web accessibility (WCAG)", short: "Accessibility" },
      { cat: "technicalSkills", priority: "Good to Have", skill: "Frontend testing (Jest, Playwright)", short: "Frontend testing" },
      { cat: "education", priority: "Good to Have", skill: "Bachelor degree in Computer Science or related field", short: "CS degree" },
      { cat: "softSkills", priority: "Important", skill: "Collaboration with design", short: "Design collaboration" },
    ],
    candidates: [
      {
        name: "Meera Pillai",
        title: "Frontend Engineer",
        employer: "Lattice Health",
        city: "Bengaluru",
        years: 4,
        months: 2,
        prevTitle: "Software Engineer",
        prevEmployer: "Orbit Retail",
        degree: "B.Tech, Computer Science",
        college: "PES University",
        skills: ["React", "TypeScript", "TanStack Query", "Playwright", "WCAG", "Figma"],
        lines: [
          "Built the patient booking flow in React and TypeScript used by 40,000 people a month",
          "Moved server state to TanStack Query and cut duplicate API calls by 60%",
          "Led an accessibility audit and fixed 120 WCAG AA issues across 30 screens",
          "Wrote Playwright end-to-end tests for checkout, raising coverage from 20% to 75%",
          "Ran weekly design reviews with two product designers to agree components before build",
        ],
        verdicts: ["auto", "E0", "M0", "M1", "E2", "M3", "M", "M4"],
        stage: "Interview",
        daysAgo: 7,
      },
      {
        name: "Aditya Sharma",
        title: "UI Developer",
        employer: "Brightline Media",
        city: "Pune",
        years: 2,
        months: 6,
        prevTitle: "Junior Web Developer",
        prevEmployer: "PixelCraft Studio",
        degree: "B.Sc, Information Technology",
        college: "Fergusson College",
        skills: ["React", "JavaScript", "Redux", "CSS", "Jest"],
        lines: [
          "Built marketing and campaign pages in React for 12 media clients",
          "Managed shared app state with Redux Toolkit across a 25-screen admin panel",
          "Added Jest unit tests for form validation helpers",
          "Started moving two components to TypeScript in the last quarter",
        ],
        verdicts: ["auto", "M0", "P3", "M1", "N", "P2", "M", "N"],
        stage: "Shortlisted",
        daysAgo: 6,
      },
      {
        name: "Fatima Khan",
        title: "Senior Frontend Engineer",
        employer: "Northwind Payments",
        city: "Bengaluru",
        years: 6,
        months: 4,
        prevTitle: "Frontend Engineer",
        prevEmployer: "Cartwheel Commerce",
        degree: "B.E., Computer Engineering",
        college: "RV College of Engineering",
        skills: ["React", "TypeScript", "Zustand", "Storybook", "Accessibility", "Vitest"],
        lines: [
          "Lead frontend engineer for the merchant dashboard, built in React and TypeScript",
          "Designed a Zustand store pattern now used by four product teams",
          "Set up Storybook with the design team so every component is reviewed before release",
          "Made the payment form screen-reader friendly and passed an external WCAG audit",
          "Mentored three engineers on testing with Vitest and Testing Library",
        ],
        verdicts: ["auto", "E0", "E0", "E1", "M3", "M4", "M", "E2"],
        stage: "Sourced",
        daysAgo: 2,
      },
      {
        name: "Rahul Bansal",
        title: "Graphic Designer",
        employer: "Inkpot Creative",
        city: "Delhi",
        years: 3,
        months: 1,
        prevTitle: "Design Intern",
        prevEmployer: "Studio Nine",
        degree: "B.Des, Communication Design",
        college: "Pearl Academy",
        skills: ["Photoshop", "Illustrator", "HTML", "CSS"],
        lines: [
          "Designed social and print campaigns for 20 retail brands",
          "Built simple landing pages in HTML and CSS for two campaigns",
          "Worked with copywriters and account managers on weekly briefs",
        ],
        verdicts: ["Partial-auto", "N", "N", "N", "N", "N", "N", "P2"],
        stage: "Rejected",
        rejectReason: "Missing React and TypeScript experience",
        daysAgo: 8,
      },
    ],
  },
  {
    title: "Product Designer",
    location: "Mumbai, India",
    types: ["Full Time", "On-site"],
    minExp: 3,
    maxExp: 6,
    minSalary: "₹16,00,000",
    maxSalary: "₹26,00,000",
    daysAgo: 8,
    summary:
      "A product designer with 3-6 years designing web products end to end, strong in Figma and user research, who can run usability tests and work closely with engineers.",
    about:
      "Join us as a Product Designer to shape how recruiters review candidates. You will run research, design flows and work with engineers until the feature ships.",
    requirements: [
      { cat: "experience", priority: "Very Important", skill: "3-6 years of product design", short: "3-6 yrs product design" },
      { cat: "technicalSkills", priority: "Very Important", skill: "Figma", short: "Figma" },
      { cat: "technicalSkills", priority: "Very Important", skill: "User research and usability testing", short: "User research" },
      { cat: "technicalSkills", priority: "Important", skill: "Design systems", short: "Design systems" },
      { cat: "technicalSkills", priority: "Good to Have", skill: "Prototyping and interaction design", short: "Prototyping" },
      { cat: "softSkills", priority: "Important", skill: "Working with engineers", short: "Engineer collaboration" },
      { cat: "softSkills", priority: "Important", skill: "Presenting design decisions", short: "Presenting" },
    ],
    candidates: [
      {
        name: "Nisha Agarwal",
        title: "Senior Product Designer",
        employer: "Kite Learning",
        city: "Mumbai",
        years: 5,
        months: 3,
        prevTitle: "Product Designer",
        prevEmployer: "Basket Grocery",
        degree: "M.Des, Interaction Design",
        college: "IDC School of Design, IIT Bombay",
        skills: ["Figma", "User research", "Design systems", "Prototyping", "Workshops"],
        lines: [
          "Designed the course player and progress pages in Figma for 2 million learners",
          "Ran 40 usability sessions and turned findings into a redesigned onboarding",
          "Built and maintained the company design system with 90 components",
          "Paired with engineers during build and reviewed every release on staging",
          "Presented design reviews to the founders and product leads every two weeks",
        ],
        verdicts: ["auto", "E0", "E1", "M2", "N", "M3", "M4"],
        stage: "Hired",
        daysAgo: 8,
      },
      {
        name: "Karan Sethi",
        title: "UX Designer",
        employer: "Harbor Insurance",
        city: "Mumbai",
        years: 3,
        months: 8,
        prevTitle: "Visual Designer",
        prevEmployer: "Bluebird Agency",
        degree: "B.Des, Product Design",
        college: "MIT Institute of Design",
        skills: ["Figma", "Sketch", "Prototyping", "Wireframes"],
        lines: [
          "Redesigned the claims form in Figma, cutting drop-off from 38% to 21%",
          "Built clickable prototypes in Figma for every major flow before development",
          "Shared weekly design updates with the claims and engineering teams",
        ],
        verdicts: ["auto", "M0", "P0", "N", "M1", "M2", "P2"],
        stage: "Shortlisted",
        daysAgo: 5,
      },
      {
        name: "Pooja Venkatesh",
        title: "Product Designer",
        employer: "Tandem HR",
        city: "Chennai",
        years: 4,
        months: 0,
        prevTitle: "UI Designer",
        prevEmployer: "Glide Travel",
        degree: "B.Arch",
        college: "Anna University",
        skills: ["Figma", "Maze", "Design tokens", "Framer"],
        lines: [
          "Designed the leave and payroll screens in Figma for 800 company customers",
          "Ran remote usability tests in Maze with 60 HR managers",
          "Introduced design tokens so the web and mobile apps share one colour and type scale",
          "Built motion prototypes in Framer for the new mobile app",
        ],
        verdicts: ["auto", "M0", "M1", "M2", "E3", "N", "N"],
        stage: "Interview",
        daysAgo: 4,
      },
      {
        name: "Siddharth Rao",
        title: "Design Intern",
        employer: "Spark Labs",
        city: "Hyderabad",
        years: 0,
        months: 10,
        prevTitle: "Freelance Designer",
        prevEmployer: "Self-employed",
        degree: "B.Des, Communication Design",
        college: "NIFT Hyderabad",
        skills: ["Figma", "Illustrator"],
        lines: [
          "Designed onboarding screens in Figma for a fitness app",
          "Made social media graphics for local businesses as a freelancer",
        ],
        verdicts: ["auto", "P0", "N", "N", "N", "N", "N"],
        stage: "Sourced",
        daysAgo: 1,
      },
    ],
  },
  {
    title: "Data Analyst",
    location: "Pune, India",
    types: ["Full Time", "Hybrid"],
    minExp: 1,
    maxExp: 3,
    minSalary: "₹8,00,000",
    maxSalary: "₹14,00,000",
    daysAgo: 6,
    summary:
      "A data analyst with 1-3 years of experience who writes solid SQL, builds dashboards people use, and explains findings clearly to business teams.",
    about:
      "We need a Data Analyst to turn hiring data into dashboards and insights for our customers and our own teams.",
    requirements: [
      { cat: "experience", priority: "Very Important", skill: "1-3 years in data analysis", short: "1-3 yrs analysis" },
      { cat: "technicalSkills", priority: "Very Important", skill: "SQL", short: "SQL" },
      { cat: "technicalSkills", priority: "Very Important", skill: "Dashboards in Power BI, Tableau or Looker", short: "BI dashboards" },
      { cat: "technicalSkills", priority: "Important", skill: "Python for data analysis (pandas)", short: "Python / pandas" },
      { cat: "technicalSkills", priority: "Good to Have", skill: "A/B testing and statistics", short: "A/B testing" },
      { cat: "education", priority: "Important", skill: "Degree in statistics, mathematics, engineering or economics", short: "Quant degree" },
      { cat: "softSkills", priority: "Important", skill: "Explaining data to non-technical teams", short: "Data storytelling" },
    ],
    candidates: [
      {
        name: "Tanvi Kulkarni",
        title: "Data Analyst",
        employer: "Quickcart",
        city: "Pune",
        years: 2,
        months: 4,
        prevTitle: "Analytics Intern",
        prevEmployer: "Finlytics",
        degree: "B.Sc, Statistics",
        college: "Savitribai Phule Pune University",
        skills: ["SQL", "Power BI", "Python", "pandas", "Excel"],
        lines: [
          "Wrote SQL on a 2 TB orders warehouse to track delivery times by city",
          "Built the Power BI operations dashboard used daily by 70 city managers",
          "Automated weekly reports with Python and pandas, saving 6 hours a week",
          "Presented monthly findings to the operations head and city leads",
        ],
        verdicts: ["auto", "M0", "E1", "M2", "N", "M", "M3"],
        stage: "Shortlisted",
        daysAgo: 5,
      },
      {
        name: "Imran Qureshi",
        title: "Business Analyst",
        employer: "Sterling Bank",
        city: "Mumbai",
        years: 3,
        months: 0,
        prevTitle: "MIS Executive",
        prevEmployer: "Sterling Bank",
        degree: "B.Com",
        college: "Mumbai University",
        skills: ["Excel", "SQL", "Tableau"],
        lines: [
          "Pulled branch performance data with SQL queries for the retail banking team",
          "Maintained Tableau dashboards for loan approvals across 40 branches",
          "Prepared monthly MIS packs in Excel for regional managers",
        ],
        verdicts: ["auto", "M0", "M1", "N", "N", "N", "P2"],
        stage: "Sourced",
        daysAgo: 3,
      },
      {
        name: "Sneha Menon",
        title: "Product Analyst",
        employer: "Wavelength Music",
        city: "Bengaluru",
        years: 1,
        months: 9,
        prevTitle: "Data Science Intern",
        prevEmployer: "Census Analytics",
        degree: "B.Tech, Mathematics and Computing",
        college: "Delhi Technological University",
        skills: ["SQL", "Looker", "Python", "A/B testing", "Statistics"],
        lines: [
          "Designed and read out 25 A/B tests on playlist recommendations",
          "Built Looker dashboards for listening time and retention",
          "Used SQL and Python to find why new users stopped listening in week two",
          "Wrote one-page experiment summaries for product managers and designers",
        ],
        verdicts: ["auto", "M2", "M1", "M2", "E0", "M", "M3"],
        stage: "Interview",
        daysAgo: 4,
      },
      {
        name: "Varun Thakur",
        title: "Sales Executive",
        employer: "Zenith Motors",
        city: "Chandigarh",
        years: 2,
        months: 2,
        prevTitle: "Sales Trainee",
        prevEmployer: "Zenith Motors",
        degree: "BBA",
        college: "Panjab University",
        skills: ["Excel", "CRM", "Negotiation"],
        lines: [
          "Tracked monthly sales targets for the showroom in Excel",
          "Updated customer records in the CRM after every test drive",
        ],
        verdicts: ["auto", "N", "N", "N", "N", "N", "N"],
        stage: "Rejected",
        rejectReason: "No SQL or dashboard experience",
        daysAgo: 6,
      },
    ],
  },
  {
    title: "DevOps Engineer",
    location: "Hyderabad, India",
    types: ["Full Time", "Remote"],
    minExp: 3,
    maxExp: 7,
    minSalary: "₹18,00,000",
    maxSalary: "₹32,00,000",
    daysAgo: 5,
    summary:
      "A DevOps engineer with 3-7 years running production systems on AWS, with Kubernetes, Terraform and CI/CD experience and a calm approach to incidents.",
    about:
      "We are hiring a DevOps Engineer to own our AWS infrastructure, deployment pipelines and monitoring.",
    requirements: [
      { cat: "experience", priority: "Very Important", skill: "3-7 years in DevOps or SRE", short: "3-7 yrs DevOps" },
      { cat: "technicalSkills", priority: "Very Important", skill: "AWS", short: "AWS" },
      { cat: "technicalSkills", priority: "Very Important", skill: "Kubernetes", short: "Kubernetes" },
      { cat: "technicalSkills", priority: "Important", skill: "Terraform", short: "Terraform" },
      { cat: "technicalSkills", priority: "Important", skill: "CI/CD pipelines", short: "CI/CD" },
      { cat: "technicalSkills", priority: "Good to Have", skill: "Monitoring with Prometheus and Grafana", short: "Monitoring" },
      { cat: "softSkills", priority: "Important", skill: "Incident handling and communication", short: "Incident handling" },
    ],
    candidates: [
      {
        name: "Arnav Gupta",
        title: "Site Reliability Engineer",
        employer: "Streamline Logistics",
        city: "Hyderabad",
        years: 5,
        months: 6,
        prevTitle: "Systems Engineer",
        prevEmployer: "Infosphere",
        degree: "B.Tech, Electronics",
        college: "JNTU Hyderabad",
        skills: ["AWS", "EKS", "Terraform", "GitHub Actions", "Prometheus", "Grafana"],
        lines: [
          "Run 14 EKS clusters on AWS serving 300 microservices",
          "Wrote Terraform modules for VPCs, RDS and EKS used by every team",
          "Moved all builds to GitHub Actions and cut deploy time from 40 to 9 minutes",
          "Set up Prometheus and Grafana alerting with clear runbooks",
          "Incident commander for 30 production incidents, writing the post-mortems",
        ],
        verdicts: ["auto", "E0", "E0", "M1", "M2", "M3", "E4"],
        stage: "Interview",
        daysAgo: 4,
      },
      {
        name: "Lakshmi Narayanan",
        title: "Cloud Engineer",
        employer: "Medisure",
        city: "Chennai",
        years: 3,
        months: 3,
        prevTitle: "Linux Administrator",
        prevEmployer: "Medisure",
        degree: "B.E., Computer Science",
        college: "SSN College of Engineering",
        skills: ["AWS", "Docker", "Jenkins", "Ansible", "Linux"],
        lines: [
          "Manage EC2, S3 and RDS for the hospital records platform on AWS",
          "Maintain Jenkins pipelines for 18 services",
          "Containerised 10 services with Docker and tried a small Kubernetes pilot",
          "On call one week a month for the production platform",
        ],
        verdicts: ["auto", "M0", "P2", "N", "M1", "N", "M3"],
        stage: "Sourced",
        daysAgo: 2,
      },
      {
        name: "Devansh Jain",
        title: "Platform Engineer",
        employer: "Ledgerly",
        city: "Remote",
        years: 4,
        months: 1,
        prevTitle: "DevOps Engineer",
        prevEmployer: "Copperleaf",
        degree: "B.Tech, Information Technology",
        college: "Nirma University",
        skills: ["GCP", "Kubernetes", "Terraform", "ArgoCD", "Grafana"],
        lines: [
          "Run GKE clusters for the accounting platform on Google Cloud",
          "Manage all infrastructure as code with Terraform",
          "Built GitOps deployments with ArgoCD for 40 services",
          "Created Grafana dashboards for latency and error budgets",
        ],
        verdicts: ["auto", "P0", "M0", "M1", "M2", "M3", "N"],
        stage: "Shortlisted",
        daysAgo: 3,
      },
    ],
  },
  {
    title: "HR Business Partner",
    location: "Gurgaon, India",
    types: ["Full Time", "On-site"],
    minExp: 4,
    maxExp: 8,
    minSalary: "₹15,00,000",
    maxSalary: "₹22,00,000",
    daysAgo: 4,
    summary:
      "An HR business partner with 4-8 years supporting business teams on performance, employee relations and workforce planning, who builds trust with managers.",
    about:
      "We are looking for an HR Business Partner to support our sales and operations teams across North India.",
    requirements: [
      { cat: "experience", priority: "Very Important", skill: "4-8 years in HR business partnering", short: "4-8 yrs HRBP" },
      { cat: "experience", priority: "Very Important", skill: "Performance management cycles", short: "Performance mgmt" },
      { cat: "technicalSkills", priority: "Important", skill: "Employee relations and investigations", short: "Employee relations" },
      { cat: "technicalSkills", priority: "Important", skill: "HR analytics and attrition reporting", short: "HR analytics" },
      { cat: "technicalSkills", priority: "Good to Have", skill: "Indian labour law", short: "Labour law" },
      { cat: "education", priority: "Important", skill: "MBA or PGDM in HR", short: "MBA HR" },
      { cat: "softSkills", priority: "Very Important", skill: "Influencing senior managers", short: "Stakeholder influence" },
    ],
    candidates: [
      {
        name: "Ritika Malhotra",
        title: "HR Business Partner",
        employer: "Arcadia Foods",
        city: "Gurgaon",
        years: 6,
        months: 2,
        prevTitle: "HR Generalist",
        prevEmployer: "Vantage Telecom",
        degree: "MBA, Human Resources",
        college: "XLRI Jamshedpur",
        skills: ["Performance management", "Employee relations", "Attrition analysis", "Labour law"],
        lines: [
          "HR partner for 1,200 sales and supply chain employees across 6 states",
          "Ran two annual performance cycles including calibration with business heads",
          "Handled 45 employee relations cases and investigations end to end",
          "Built an attrition dashboard that helped cut first-year attrition by 9 points",
          "Advised regional heads on restructuring, gaining sign-off from the leadership team",
        ],
        verdicts: ["auto", "M1", "M2", "M3", "N", "M", "E4"],
        stage: "Interview",
        daysAgo: 3,
      },
      {
        name: "Gaurav Saini",
        title: "Talent Acquisition Lead",
        employer: "Pinnacle Software",
        city: "Noida",
        years: 5,
        months: 0,
        prevTitle: "Senior Recruiter",
        prevEmployer: "TalentBridge",
        degree: "PGDM, Human Resources",
        college: "IMT Ghaziabad",
        skills: ["Recruitment", "Employer branding", "Hiring analytics"],
        lines: [
          "Lead a team of 6 recruiters hiring 300 engineers a year",
          "Built hiring funnel reports for the leadership team",
          "Partnered with engineering managers on workforce plans each quarter",
        ],
        verdicts: ["auto", "N", "N", "P1", "N", "M", "M2"],
        stage: "Sourced",
        daysAgo: 1,
      },
      {
        name: "Shreya Bose",
        title: "Senior HR Executive",
        employer: "Eastern Cables",
        city: "Kolkata",
        years: 4,
        months: 4,
        prevTitle: "HR Executive",
        prevEmployer: "Eastern Cables",
        degree: "MBA, Human Resources",
        college: "IISWBM Kolkata",
        skills: ["Performance appraisal", "Labour law", "Payroll", "Grievance handling"],
        lines: [
          "Coordinated the yearly appraisal process for 900 plant employees",
          "Handled worker grievances and supported disciplinary enquiries",
          "Managed compliance with the Factories Act and Shops and Establishments Act",
        ],
        verdicts: ["auto", "M0", "M1", "N", "M2", "M", "N"],
        stage: "Shortlisted",
        daysAgo: 2,
      },
    ],
  },
  {
    title: "Customer Success Manager",
    location: "Remote, India",
    types: ["Full Time", "Remote"],
    minExp: 2,
    maxExp: 5,
    minSalary: "₹10,00,000",
    maxSalary: "₹18,00,000",
    daysAgo: 3,
    summary:
      "A customer success manager with 2-5 years in B2B SaaS who owns renewals, runs onboarding and keeps customers healthy with clear, regular communication.",
    about:
      "We need a Customer Success Manager to help hiring teams get value from HireLens, from onboarding to renewal.",
    requirements: [
      { cat: "experience", priority: "Very Important", skill: "2-5 years in B2B SaaS customer success", short: "2-5 yrs SaaS CS" },
      { cat: "experience", priority: "Very Important", skill: "Owning renewals and churn", short: "Renewals" },
      { cat: "technicalSkills", priority: "Important", skill: "Customer onboarding", short: "Onboarding" },
      { cat: "technicalSkills", priority: "Important", skill: "CRM tools (HubSpot, Salesforce)", short: "CRM" },
      { cat: "technicalSkills", priority: "Good to Have", skill: "HR tech domain knowledge", short: "HR tech" },
      { cat: "softSkills", priority: "Very Important", skill: "Clear written and spoken communication", short: "Communication" },
    ],
    candidates: [
      {
        name: "Zoya Siddiqui",
        title: "Customer Success Manager",
        employer: "Rosterly",
        city: "Lucknow",
        years: 3,
        months: 5,
        prevTitle: "Onboarding Specialist",
        prevEmployer: "Rosterly",
        degree: "BBA",
        college: "Amity University",
        skills: ["Renewals", "Onboarding", "HubSpot", "HR tech", "QBRs"],
        lines: [
          "Own 60 mid-market accounts of a shift-scheduling SaaS with 94% gross retention",
          "Ran onboarding for 120 new customers with a 30-day go-live plan",
          "Track health scores and renewals in HubSpot",
          "Run quarterly business reviews with HR heads and operations managers",
        ],
        verdicts: ["auto", "E0", "M1", "M2", "M0", "M3"],
        stage: "Shortlisted",
        daysAgo: 2,
      },
      {
        name: "Nikhil Arora",
        title: "Account Manager",
        employer: "PrintPro",
        city: "Delhi",
        years: 2,
        months: 8,
        prevTitle: "Inside Sales Executive",
        prevEmployer: "PrintPro",
        degree: "B.Com",
        college: "Delhi University",
        skills: ["Account management", "Salesforce", "Upselling"],
        lines: [
          "Manage 40 corporate print accounts and their yearly contracts",
          "Log all customer calls and orders in Salesforce",
          "Grew repeat orders by 18% through upselling",
        ],
        verdicts: ["Partial-auto", "P0", "N", "M1", "N", "P0"],
        stage: "Sourced",
        daysAgo: 1,
      },
      {
        name: "Ankita Deshmukh",
        title: "Customer Success Lead",
        employer: "Payloop",
        city: "Pune",
        years: 4,
        months: 9,
        prevTitle: "Customer Success Manager",
        prevEmployer: "Formstack India",
        degree: "MBA, Marketing",
        college: "Symbiosis Centre for Management",
        skills: ["Churn reduction", "Onboarding", "Salesforce", "Gainsight", "Team lead"],
        lines: [
          "Lead 4 CSMs covering 200 SaaS accounts worth INR 30 Cr a year",
          "Cut logo churn from 14% to 7% with an early-warning health score",
          "Redesigned onboarding so new customers go live in 14 days instead of 35",
          "Run renewals forecasting in Salesforce and Gainsight",
          "Write the monthly customer newsletter and release notes",
        ],
        verdicts: ["auto", "E1", "E2", "M3", "N", "M4"],
        stage: "Hired",
        daysAgo: 3,
      },
    ],
  },
];

/** Extra candidates for jobs that already exist, matched by title. */
const EXTRA_FOR_EXISTING: Record<string, CandidateSpec[]> = {
  "Backend Engineer (Test Job)": [
    {
      name: "Harsh Vardhan",
      title: "Backend Engineer",
      employer: "Tickr Finance",
      city: "Bengaluru",
      years: 3,
      months: 7,
      prevTitle: "Software Engineer",
      prevEmployer: "Mapleworks",
      degree: "B.Tech, Computer Science",
      college: "NIT Trichy",
      skills: ["Node.js", "TypeScript", "MongoDB", "Redis", "REST APIs"],
      lines: [
        "Built the order matching service in Node.js and TypeScript handling 3,000 requests a second",
        "Designed MongoDB schemas and indexes for 400 million trade records",
        "Designed versioned REST APIs used by the web and mobile apps",
        "Added Redis caching that cut p95 latency from 220 ms to 60 ms",
        "Pair with frontend engineers on API contracts before each sprint",
      ],
      verdicts: ["auto", "E0", "M0", "E1", "M2", "M3", "M", "M4", "M4"],
      stage: "Interview",
      daysAgo: 5,
    },
    {
      name: "Divya Krishnan",
      title: "Java Developer",
      employer: "Coastal Insurance",
      city: "Chennai",
      years: 4,
      months: 0,
      prevTitle: "Associate Developer",
      prevEmployer: "Coastal Insurance",
      degree: "B.E., Information Technology",
      college: "Anna University",
      skills: ["Java", "Spring Boot", "PostgreSQL", "REST APIs"],
      lines: [
        "Build policy and claims APIs in Java and Spring Boot",
        "Designed REST endpoints for the partner portal",
        "Wrote a small internal tool in Node.js to sync policy documents",
        "Present sprint demos to the claims operations team",
      ],
      verdicts: ["auto", "P2", "N", "N", "M1", "N", "M", "M3", "N"],
      stage: "Sourced",
      daysAgo: 2,
    },
    {
      name: "Omkar Patil",
      title: "Full Stack Developer",
      employer: "Greenleaf Agritech",
      city: "Pune",
      years: 2,
      months: 3,
      prevTitle: "Intern",
      prevEmployer: "CodeNest",
      degree: "B.E., Computer Engineering",
      college: "COEP Pune",
      skills: ["Node.js", "Express", "MongoDB", "React", "TypeScript"],
      lines: [
        "Build Express APIs in Node.js for a farm advisory app with 50,000 users",
        "Moved the API codebase from JavaScript to TypeScript",
        "Store crop and weather data in MongoDB",
        "Work daily with the mobile team to ship features together",
      ],
      verdicts: ["auto", "M0", "M1", "M2", "P0", "N", "M", "P3", "M3"],
      stage: "Shortlisted",
      daysAgo: 4,
    },
  ],
  "Talent Acquisition Intern": [
    {
      name: "Priya Saxena",
      title: "Recruitment Intern",
      employer: "HireHub Consulting",
      city: "Gurgaon",
      years: 0,
      months: 8,
      prevTitle: "Campus Ambassador",
      prevEmployer: "Unstop",
      degree: "BBA, Human Resources",
      college: "Amity University Gurgaon",
      skills: ["Naukri", "LinkedIn Recruiter", "Screening calls", "Excel"],
      lines: [
        "Sourced 600 profiles from Naukri and LinkedIn for sales and tech roles",
        "Made 40 screening calls a day and scheduled interviews with hiring managers",
        "Kept the candidate tracker in Excel up to date for 12 open roles",
        "Coordinated 150 interviews end to end, from invite to feedback",
        "Started a referral drive on LinkedIn that brought in 35 candidates",
        "Set up my own sourcing tracker without being asked",
        "Took ownership of the campus hiring calendar for my team",
        "Spoke with 1,000 plus candidates over phone and video",
      ],
      verdicts: ["M0", "M1", "auto", "M0", "M2", "M3", "E7", "M4", "M5", "M6"],
      stage: "Shortlisted",
      daysAgo: 3,
    },
    {
      name: "Rohit Yadav",
      title: "Marketing Intern",
      employer: "Brewhouse Coffee",
      city: "Delhi",
      years: 0,
      months: 5,
      prevTitle: "Student",
      prevEmployer: "Delhi University",
      degree: "B.A., English",
      college: "Delhi University",
      skills: ["Social media", "Canva", "Content writing"],
      lines: [
        "Ran the Instagram page and grew followers from 2,000 to 9,000",
        "Wrote blog posts and newsletters every week",
        "Organised two campus events with 300 attendees",
      ],
      verdicts: ["N", "N", "auto", "N", "N", "N", "P2", "M0", "N", "M2"],
      stage: "Sourced",
      daysAgo: 1,
    },
  ],
};

// ---------------------------------------------------------------------------
// Builders
// ---------------------------------------------------------------------------

const toAscii = (text: string) =>
  text
    .replace(/[–—]/g, "-")
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[^\x20-\x7e]/g, "");

/** A tiny one-page PDF with the given lines (Helvetica, no dependencies). */
function buildPdf(lines: Array<{ text: string; size: number; gap?: number }>): Buffer {
  let y = 790;
  const ops: string[] = ["BT"];
  for (const line of lines) {
    y -= line.gap ?? line.size + 6;
    const safe = toAscii(line.text).replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
    ops.push(`/F1 ${line.size} Tf 1 0 0 1 56 ${y} Tm (${safe}) Tj`);
  }
  ops.push("ET");
  const stream = ops.join("\n");
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    `<< /Length ${Buffer.byteLength(stream)} >>\nstream\n${stream}\nendstream`,
  ];
  let body = "%PDF-1.4\n";
  const offsets: number[] = [];
  objects.forEach((obj, i) => {
    offsets.push(Buffer.byteLength(body));
    body += `${i + 1} 0 obj\n${obj}\nendobj\n`;
  });
  const xref = Buffer.byteLength(body);
  body += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const off of offsets) {
    body += `${String(off).padStart(10, "0")} 00000 n \n`;
  }
  body += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(body, "latin1");
}

const S3_BASE = `http://127.0.0.1:${process.env.S3_MOCK_PORT || 9100}/${process.env.AWS_S3_BUCKET_NAME || "hirelens-local"}`;

async function uploadPdf(key: string, pdf: Buffer): Promise<string> {
  const url = `${S3_BASE}/${key}`;
  const res = await fetch(url, { method: "PUT", body: new Uint8Array(pdf), headers: { "Content-Type": "application/pdf" } });
  if (!res.ok) {
    throw new Error(`Upload failed (${res.status}) for ${key}. Is the S3 mock running (pnpm s3:mock)?`);
  }
  return url;
}

const contactFor = (name: string, index: number) => ({
  email: `${name.toLowerCase().replace(/[^a-z]+/g, ".")}@example.com`,
  // 90000 0xxxx is not a range handed out to subscribers; fine for demo data.
  phone: `+91 90000 ${String(10000 + index * 137).slice(-5)}`,
});

function experienceVerdict(spec: CandidateSpec, req: Requirement, min: number, max: number, forced?: Criteria) {
  const total = spec.years + spec.months / 12;
  let criteria: Criteria = forced ?? "Meets";
  if (!forced) {
    if (total < min - 1) criteria = "Does Not Meet";
    else if (total < min) criteria = "Partial";
    else if (total > max + 1) criteria = "Exceeds";
  }
  const span = `${spec.years} year${spec.years === 1 ? "" : "s"} ${spec.months} month${spec.months === 1 ? "" : "s"}`;
  const evidence =
    criteria === "Does Not Meet"
      ? `The resume shows ${span} of work experience as ${spec.title}, short of the ${min}-${max} years asked for.`
      : criteria === "Partial"
        ? `The resume shows ${span} of work experience, close to but not quite the ${min}-${max} years asked for, and not all of it is directly in this area.`
        : `The resume shows ${span} of relevant experience, currently as ${spec.title} at ${spec.employer}.`;
  return { skill: req.skill, priority: req.priority, criteria, detailed_evidence: evidence };
}

function gradeCandidate(spec: CandidateSpec, reqs: Requirement[], min: number, max: number) {
  const grouped: Record<Category, unknown[]> = { experience: [], technicalSkills: [], education: [], softSkills: [] };
  const ratings: Array<{ priority: Priority; criteria: Criteria }> = [];
  const strengths: string[] = [];
  const gaps: string[] = [];
  reqs.forEach((req, i) => {
    const code = spec.verdicts[i] ?? "N";
    let item: { skill: string; priority: Priority; criteria: Criteria; detailed_evidence: string };
    if (code === "auto" || code === "Partial-auto") {
      item = experienceVerdict(spec, req, min, max, code === "Partial-auto" ? "Partial" : undefined);
    } else {
      const criteria = LETTER[code[0]] ?? "Does Not Meet";
      const lineIndex = code.length > 1 ? Number(code.slice(1)) : null;
      const label = req.short ?? req.skill;
      let evidence: string;
      if (criteria === "Does Not Meet") {
        evidence = `The resume does not mention ${label.toLowerCase()} or work that shows it.`;
      } else if (req.cat === "education") {
        evidence = `The resume lists ${spec.degree} from ${spec.college}.`;
      } else {
        const quote = lineIndex !== null ? spec.lines[lineIndex] : spec.lines[0];
        evidence = `The resume says: "${quote}."`;
        if (criteria === "Partial") evidence += " This covers part of the requirement, not all of it.";
        if (criteria === "Exceeds") evidence += " This goes beyond what the role asks for.";
      }
      item = { skill: req.skill, priority: req.priority, criteria, detailed_evidence: evidence };
    }
    ratings.push({ priority: item.priority, criteria: item.criteria });
    (item.criteria === "Does Not Meet" ? gaps : strengths).push(req.short ?? req.skill);
    grouped[req.cat].push({ ...item, tailored_actionable: [], task_action_result: [], missing_elements: [] });
  });
  const totalMarks = reqs.reduce((sum, r) => sum + gradingCriteria[r.priority].Exceeds, 0);
  const got = ratings.reduce((sum, r) => sum + gradingCriteria[r.priority][r.criteria], 0);
  const score = Math.min(100, Math.ceil((got / totalMarks) * 100));
  const first = spec.name.split(" ")[0];
  const summary = [
    `${first} has ${spec.years} years ${spec.months} months of experience, currently ${spec.title} at ${spec.employer}.`,
    strengths.length ? `The resume shows evidence for ${strengths.slice(0, 4).join(", ")}.` : "The resume shows little evidence for the listed requirements.",
    gaps.length ? `No evidence was found for ${gaps.slice(0, 4).join(", ")}.` : "Every listed requirement has supporting evidence.",
    "Review the quoted lines before deciding; this is a summary, not a decision.",
  ];
  return { grouped, score, summary };
}

const criteriaQuestionsFor = (reqs: Requirement[]) => {
  const pick = (cat: Category) => reqs.filter((r) => r.cat === cat).map((r) => ({ question: r.skill, importance: r.priority }));
  return {
    experience: pick("experience"),
    education: pick("education"),
    technical: pick("technicalSkills"),
    softskill: pick("softSkills"),
  };
};

const jdGradingFor = (reqs: Requirement[]) => {
  const pick = (cat: Category) =>
    reqs.filter((r) => r.cat === cat).map((r) => ({ skill: r.skill, shortFormOfSkill: r.short ?? r.skill, priority: r.priority }));
  return {
    experience: pick("experience"),
    technicalSkills: pick("technicalSkills"),
    education: pick("education"),
    softSkills: pick("softSkills"),
  };
};

const requirementsFromJob = (jdGrading: Record<string, Array<{ skill: string; shortFormOfSkill?: string; priority: Priority }>>) => {
  const order: Category[] = ["experience", "technicalSkills", "education", "softSkills"];
  return order.flatMap((cat) => (jdGrading[cat] ?? []).map((r) => ({ cat, priority: r.priority, skill: r.skill, short: r.shortFormOfSkill })));
};

const daysAgo = (days: number, hourOffset = 0) => new Date(Date.now() - days * 86_400_000 - hourOffset * 3_600_000);

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  const ownerEmail = (process.argv[2] || "pratham@hirelens.com").toLowerCase();
  const uri =
    process.env.MONGODB_URI ||
    "mongodb://docdbuser:docdbpass123@127.0.0.1:10260/hirelens?authSource=admin&directConnection=true";
  await mongoose.connect(uri, {
    retryWrites: false,
    tls: process.env.DOCUMENTDB_SSL === "true",
    tlsCAFile: process.env.DOCUMENTDB_SSL_CA_PATH,
  });
  const db = mongoose.connection.db;
  if (!db) throw new Error("No database connection");
  const jobs = db.collection("jobdescriptions");
  const apps = db.collection("jobapplications");

  const owner = await db.collection("users").findOne({ email: ownerEmail });
  const ownerHr = owner ? await db.collection("userhrs").findOne({ userId: owner._id }) : null;
  if (!owner || !ownerHr?.organisationId) throw new Error(`${ownerEmail} has no organisation`);
  const organisationId = ownerHr.organisationId as Types.ObjectId;
  const template = await jobs.findOne({ added_by: owner._id }, { sort: { createdAt: -1 } });

  const codes = (await jobs.find({ job_code: /^PRA\d+$/ }, { projection: { job_code: 1 } }).toArray()).map((j) =>
    Number(String(j.job_code).slice(3))
  );
  let nextCode = Math.max(0, ...codes) + 1;
  let personIndex = await apps.countDocuments();
  let jobsAdded = 0;
  let candidatesAdded = 0;

  async function addCandidates(jobId: Types.ObjectId, reqs: Requirement[], min: number, max: number, list: CandidateSpec[]) {
    for (const spec of list) {
      personIndex += 1;
      const { email, phone } = contactFor(spec.name, personIndex);
      if (await apps.findOne({ jobId, emailLower: email })) {
        console.log(`  exists   ${spec.name}`);
        continue;
      }
      const pdf = buildPdf([
        { text: spec.name, size: 20, gap: 0 },
        { text: `${spec.title}, ${spec.employer} | ${spec.city}`, size: 11, gap: 22 },
        { text: `${email} | ${phone}`, size: 10 },
        { text: "Experience", size: 13, gap: 30 },
        { text: `${spec.title}, ${spec.employer}`, size: 11, gap: 20 },
        ...spec.lines.map((text) => ({ text: `- ${text}`, size: 10 })),
        { text: `${spec.prevTitle}, ${spec.prevEmployer}`, size: 11, gap: 22 },
        { text: "Education", size: 13, gap: 30 },
        { text: `${spec.degree}, ${spec.college}`, size: 10, gap: 20 },
        { text: "Skills", size: 13, gap: 30 },
        { text: spec.skills.join(", "), size: 10, gap: 20 },
      ]);
      const resume = await uploadPdf(`applications/${jobId}/${randomUUID()}.pdf`, pdf);
      const { grouped, score, summary } = gradeCandidate(spec, reqs, min, max);
      const created = daysAgo(spec.daysAgo, personIndex % 9);
      const totalMonths = spec.years * 12 + spec.months;
      await apps.insertOne({
        jobId,
        candidateUserId: null,
        organisationId,
        isBulkUploadApplication: true,
        appliedViaLink: false,
        privacyPolicyAcceptedAt: null,
        pendingProviderScenarioId: null,
        firstName: spec.name,
        lastName: null,
        linkedin: null,
        technicalSkill: spec.skills,
        experienceMonths: totalMonths,
        currentSalaryNumeric: 0,
        expectedSalaryNumeric: 0,
        skills: [],
        resume,
        screeningScore: score,
        stage: spec.stage,
        stageHistory: STAGE_PATH[spec.stage],
        rejectReason: spec.rejectReason ? [spec.rejectReason] : [],
        stage_duration: 0,
        aiInterviewEnabled: false,
        aiInterviewReminderCount: 0,
        aiInterviewReminderLastSentAt: null,
        aiInterviewPendingLink: null,
        aiInterviewSummary: null,
        aiInterviewDetails: null,
        isOpened: spec.stage !== "Sourced",
        sourcedFrom: "Uploaded",
        isImported: false,
        needsManualReview: false,
        manualReviewReason: null,
        uploadedFiles: [],
        screeningQuestions: [],
        comments: [],
        email,
        emailLower: email,
        phoneNumber: phone,
        yearsOfExperience: spec.years,
        monthsOfExperience: spec.months,
        currentDesignation: spec.title,
        currentEmployer: spec.employer,
        cvGrading: {
          profile_details: {
            name: spec.name,
            email,
            contact: phone,
            dateOfBirth: "",
            current_designation: spec.title,
            current_employer: spec.employer,
            education_degree_and_field_name: spec.degree,
            college: spec.college,
            technical_skill: spec.skills,
            summary,
          },
          ...grouped,
        },
        resumeParsedData: {
          resume: {
            About: {
              Name: spec.name,
              Mobile: [phone],
              Email: email,
              Linkedin: null,
              About: `${spec.title} at ${spec.employer}.`,
              TotalWorkExperience: { years: spec.years, month: spec.months },
              TotalInternshipExperience: { years: 0, month: 0 },
            },
            WorkExperience: [
              {
                Timeline: { Start: "", End: "Present" },
                Title: spec.title,
                Company: spec.employer,
                Location: { city: spec.city, state: null, country: "India" },
                Skills: spec.skills,
                Type: "full-time",
                Description: spec.lines,
              },
              {
                Timeline: { Start: "", End: "" },
                Title: spec.prevTitle,
                Company: spec.prevEmployer,
                Location: { city: spec.city, state: null, country: "India" },
                Skills: [],
                Type: "full-time",
                Description: [],
              },
            ],
            Internships: [],
            Projects: [],
            Publications: [],
            Education: [
              {
                College: spec.college,
                Degree: spec.degree.split(",")[0],
                Course: spec.degree.split(",")[1]?.trim() ?? null,
                Location: null,
                Timeline: { Start: "", End: "" },
                CGPA: null,
              },
            ],
            CandidateOverall: {
              Skills: spec.skills.map((s) => s.toLowerCase()),
              LookingFor: null,
              Hobbies: [],
              SpokenLanguages: [],
              Extracurriculars: [],
              Awards: [],
              Achievements: [],
              Certificates: [],
            },
            Weblinks: { LinkedIn: null, GitHub: null, Portfolio: null },
            Misc: { Location: spec.city },
          },
        },
        createdAt: created,
        updatedAt: created,
        __v: 0,
      });
      candidatesAdded += 1;
      console.log(`  added    ${spec.name.padEnd(20)} ${String(score).padStart(3)}  ${spec.stage}`);
    }
  }

  for (const spec of NEW_JOBS) {
    const existing = await jobs.findOne({ organisationId, job_title: spec.title });
    let jobId: Types.ObjectId;
    if (existing) {
      console.log(`exists   ${spec.title}`);
      jobId = existing._id;
    } else {
      const created = daysAgo(spec.daysAgo);
      const html =
        `<p>${spec.about}</p><p><strong>What you will need</strong></p><ul>` +
        spec.requirements.map((r) => `<li>${r.skill}</li>`).join("") +
        "</ul>";
      const { insertedId } = await jobs.insertOne({
        job_code: `PRA${String(nextCode++).padStart(3, "0")}`,
        view_count: 0,
        organisationId,
        organizationProfileId: template?.organizationProfileId ?? null,
        organizationProfileIndex: template?.organizationProfileIndex ?? 0,
        organizationProfileName: template?.organizationProfileName ?? "HireLens",
        added_by: owner._id,
        job_title: spec.title,
        job_description: html,
        job_descp_file: null,
        min_experience: String(spec.minExp),
        max_experience: String(spec.maxExp),
        experience_param: "Years",
        min_salary_range: spec.minSalary,
        max_salary_range: spec.maxSalary,
        salary_param: "Per Year",
        should_salary_visible: true,
        job_location: spec.location,
        job_type: spec.types,
        jdGrading: jdGradingFor(spec.requirements),
        total_marks: spec.requirements.reduce((sum, r) => sum + gradingCriteria[r.priority].Exceeds, 0),
        idealCandidateSummary: spec.summary,
        criteriaQuestions: criteriaQuestionsFor(spec.requirements),
        screeningQuestions: template?.screeningQuestions ?? {
          skillWeightages: { communicationSkills: 25, problemSolvingApproach: 25, domainKnowledge: 25, professionalBehavior: 25 },
          preDefined: [],
          languagePreference: "only_english",
          custom: [],
          aiCustomQuestions: [],
        },
        aiInterviewEnabled: false,
        status: "active",
        applied_applications: [],
        createdAt: created,
        updatedAt: created,
        __v: 0,
      });
      jobId = insertedId;
      jobsAdded += 1;
      console.log(`added    ${spec.title}`);
    }
    await addCandidates(jobId, spec.requirements, spec.minExp, spec.maxExp, spec.candidates);
  }

  for (const [title, list] of Object.entries(EXTRA_FOR_EXISTING)) {
    const job = await jobs.findOne({ organisationId, job_title: title });
    if (!job) {
      console.log(`missing  ${title} (skipped its extra candidates)`);
      continue;
    }
    console.log(`existing ${title}`);
    const reqs = requirementsFromJob(job.jdGrading ?? {});
    await addCandidates(job._id, reqs, Number(job.min_experience) || 0, Number(job.max_experience) || 0, list);
  }

  console.log(`\n${jobsAdded} jobs and ${candidatesAdded} candidates added.`);
  await mongoose.disconnect();
}

main().catch(async (error) => {
  console.error(error instanceof Error ? error.message : error);
  await mongoose.disconnect();
  process.exit(1);
});
