import { FormState } from '@/viewModels/passAwayInfo/passAwayInfoModel';
export type ReqParams = {
  u_id?: number;
  reqBody: FormState;
};

export type AppleReqParams = {
  pid: number;
  reqBody: {
    receipt: string;
    product_id: string;
    transaction_id: string;
  };
};

export type GoogleReqParams = {
  pid: number;
  reqBody: {
    purchase_token: string;
    product_id: string;
  };
};

export type FileType =
  | 'death_certificate'
  | 'id_card_copy'
  | 'relationship_proof'
  | 'inheritor_id_proof';

export type BindFileParams = {
  u_id: number;
  fileUri: string;
  fileType: FileType;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  reqData?: Record<string, any>;
};
