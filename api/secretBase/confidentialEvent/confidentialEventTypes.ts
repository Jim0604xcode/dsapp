import { FormState } from '@/viewModels/confidentialEventEditForm/confidentialEventEditFormModel';
export type ReqParams = {
  id?: number;
  reqBody: FormState;
};
export type ResData = {
  confidential_event_id: number;
  event_name: string;
  event_details: string;
};
