import { tFormState } from '@/viewModels/trust/trustModel';
export type ReqParams = {
  id?: number;
  reqBody: tFormState;
};

export type ResData = {
  trust_id: number;
  did_trust: boolean;
  did_trust_date: string;
  trust_name: string;
  contact_person: string;
  mobile: string;
  settlor: string;
  beneficiary: string;
  comment: string;
  updated_at: string;
};
