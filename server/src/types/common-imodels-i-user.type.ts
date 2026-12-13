interface IMoreDetails {
  organization_name: string;
}

interface IScenario {
  ScenarioId: string;
  AppliedFrom: string;
  SessionId: string[];
}

export interface UserTypes {
  _id?: string | null;
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
  companyLinkedIn?: string;
  moreDetails?: IMoreDetails;
  Scenarios?: IScenario[];
  phoneNumber?: string;
  access_token?: string | null;
  refresh_token?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}
