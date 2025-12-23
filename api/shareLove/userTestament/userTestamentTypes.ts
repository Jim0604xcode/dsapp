import { utFormState } from '@/viewModels/userTestament/userTestamentModel';
export type ReqParams = {
  id?: number;
  reqBody: utFormState;
};

export type ResData = {
  user_testament_id: number;
  did_testament: boolean;
  did_testament_date: string;
  testament_store_in: string;
  comment: string;
  updated_at: string;
};
