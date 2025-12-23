import { translate } from '@/lib';
import * as yup from 'yup';
export const propertyFormSchema = yup
  .object({
    id: yup.number().notRequired(),
    property_address: yup
      .string()
      .max(500, translate('errors.max_length', { max: 500 }))
      .required(translate('errors.required.title')),
    property_name: yup
      .string()
      .max(100, translate('errors.max_length', { max: 100 }))
      .required(translate('errors.required.title')),
    remarks: yup
      .string()
      .max(1000, translate('errors.max_length', { max: 1000 }))
      .optional(),
  })
  .required();
export type propertyFormState = yup.InferType<typeof propertyFormSchema>;
export type FormState = {
  id?: number | null;
  property_name: string;
  property_address: string;
  remarks: string;
};
