import { foFormState } from '@/viewModels/familyOffice/familyOfficeModel';
export type ReqParams = {
  id?: number;
  reqBody: foFormState;
};

export type ResData = {
  family_office_id: number;
  did_family_office: boolean;
  did_family_office_date: string;
  family_office_name: string;
  registeration_address: string;
  contact_person: string;
  mobile: string;
  comment: string;
  updated_at: string;
};
