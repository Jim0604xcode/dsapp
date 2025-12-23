import { FormStatePutByUIMeta } from '@/viewModels/userInheritorEditForm/userInheritorEditFormModel';
import { FormState } from '@/viewModels/userInheritorSubmitForm/userInheritorSubmitFormModel';
export type ReqParams = {
  id?: number;
  reqBody: FormState;
};

export type FormStatePutByWaiting = {
  inviate_status: `WIP` | `ACCEPT` | `REJECT` | `EXPIRE`;
};
export type ReqParamsPutByWaiting = {
  jwt: string;
  reqBody: FormStatePutByWaiting;
};

export type ReqParamsPutByUIMeta = {
  id?: number;
  reqBody: FormStatePutByUIMeta;
};

export type ResData = {
  inheritor_id: number;
  inviate_status: `WIP` | `ACCEPT` | `REJECT` | `EXPIRE`;
  invitation_expire_date: string;
  inheritor_user_id: string;
  given_name: string;
  family_name: string;
  phone_number: string;
  updated_at: string;
  LB: boolean;
  OP: boolean;
  LET: boolean;
  SB: boolean;
  HM: boolean;
  MTS: boolean;
  LS: boolean;
  FC: boolean;
  PE: boolean;
};

export type UserInheritorData = ResData & {
  ulink: string;
  sender_name: string;
};

export type UserInheritorResponseData = {
  maximum_no_inheritor: number;
  result_list: Array<UserInheritorData>;
};

export type ResData_by_accept = {
  inheritor_id: number;
  user_id: string;
  updated_at: string;
  ui_status: string;
  given_name: string;
  family_name: string;
  phone_number: string;
  birthdate: string;
};
