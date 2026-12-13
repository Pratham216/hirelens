export interface TalentPoolSearchKeys {
  title_ids: string[];
  primary_department_ids: string[];
  secondary_department_ids: string[];
  sub_departments: string[];
  specializations: string[];
  primary_industry_ids: string[];
  secondary_industry_ids: string[];
  sub_industry_ids: string[];
  company_sectors: string[];
  seniority_levels: string[];
  skills: string[];
  experience_months: number;
  internship_months: number;
  current_city: string | null;
  current_state: string | null;
  current_tier: string | null;
  preferred_cities: string[];
  current_ctc_lpa: number | null;
  expected_ctc_lpa: number | null;
  notice_period_days: number | null;
  highest_qualification_group: string | null;
  applied_on: string | null;
  has_phone: boolean;
  has_email: boolean;
  has_proof_of_work: boolean;
}

