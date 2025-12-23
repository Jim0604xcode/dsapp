import * as yup from 'yup';
import { translate } from '@/lib';
export const clftFormSchema = yup
  .object({
    id: yup.number().notRequired(),
    typeName: yup
      .string()
      .required(translate('errors.required.title'))
      .max(255, translate('errors.max_length', { max: 255 })),
    typeDescription: yup
      .string()
      .optional()
      .max(255, translate('errors.max_length', { max: 255 })),
  })
  .required();

export type clftFormState = yup.InferType<typeof clftFormSchema>;

export type FormState = {
  id?: number | null;
  typeName: string;
  typeDescription: string;
};
