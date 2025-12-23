import { FormState } from '@/viewModels/organsDonorEditForm/organsDonorEditFormModel';
export enum ArrangeType {
  YES = 'YES',
  NO = 'NO',
  NOT_YET = 'NOT_YET',
}
// export type FormState = {
//   id?: number | null;
//   did_arrange_organ_donor: ArrangeType; // Use the enum directly
//   contact_organization: string;
//   comment: string;
// };
export type ReqParams = {
  id?: number;
  reqBody: FormState;
};
export type ResData = {
  organs_donor_id: number;
  did_arrange_organ_donor: `YES` | `NO` | `NOT_YET`;
  contact_organization: string;
  comment: string;
  updated_at: string;
};
