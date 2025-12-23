import { FormState } from '@/viewModels/bankAccountEditForm/bankAccountEditFormModel';
export type ReqParams = {
  id?: number;
  reqBody: FormState;
};
export type ResData = {
  bank_account_id: number;
  bank_account_name: string;
  bank_account_number: string;
  currency: string;
};
