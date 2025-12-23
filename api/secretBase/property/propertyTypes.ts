import { FormState } from '@/viewModels/propertyEditForm/propertyEditFormModel';
export type ReqParams = {
  id?: number;
  reqBody: FormState;
};
export type ResData = {
  property_id: number;
  property_name: string;
  property_address: string;
  remarks: string;
};
