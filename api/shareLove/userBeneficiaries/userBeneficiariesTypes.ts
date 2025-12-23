export enum BeneficiaryType {
  PHONE = 'PHONE',
  INSURANCE = 'INSURANCE',
}
export type FormState = {
  id?: number | null;
  beneficiary_type: BeneficiaryType; // Use the enum directly
  platform_or_company: string;
  first_name: string;
  last_name: string;
  contact_country_code?: string;
  contact_number?: string;
  relation: string;
};
export type ReqParams = {
  id?: number;
  reqBody: FormState;
};
export type ResData = {
  beneficiary_id: number;
  beneficiary_type: `PHONE` | `ISURANCE`;
  platform_or_company: string;
  first_name: string;
  last_name: string;
  relation: string;
  updated_at: string;
  contact_country_code: string;
  contact_number: string;
};
