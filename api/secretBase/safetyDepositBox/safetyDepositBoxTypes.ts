import { FormState } from '@/viewModels/safetyDepositBoxEditForm/safetyDepositBoxEditFormModel';
export type ReqParams = {
  id?: number;
  reqBody: FormState;
};
export type ResData = {
  safety_deposit_box_id: number;
  safety_deposit_box_name: string;
  safety_deposit_box_open_method: string;
  safety_deposit_box_address: string;
  remarks: string;
};
