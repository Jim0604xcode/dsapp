import { translate } from '@/lib';
import * as yup from 'yup';
export const safetyDepositBoxFormSchema = yup
  .object({
    id: yup.number().notRequired(),
    safety_deposit_box_name: yup
      .string()
      .max(100, translate('errors.max_length', { max: 100 }))
      .required(translate('errors.required.title')),
    safety_deposit_box_open_method: yup
      .string()
      .max(500, translate('errors.max_length', { max: 500 }))
      .required(translate('errors.required.title')),
    safety_deposit_box_address: yup
      .string()
      .max(500, translate('errors.max_length', { max: 500 }))
      .required(translate('errors.required.title')),
    remarks: yup
      .string()
      .max(1000, translate('errors.max_length', { max: 1000 }))
      .optional(),
  })
  .required();
export type safetyDepositBoxFormState = yup.InferType<
  typeof safetyDepositBoxFormSchema
>;
export type FormState = {
  id?: number | null;
  safety_deposit_box_name: string;
  safety_deposit_box_open_method: string;
  safety_deposit_box_address: string;
  remarks: string;
};
