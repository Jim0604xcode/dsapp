import * as yup from 'yup';
import { translate } from '@/lib';
export const llitwFormSchema = yup
  .object({
    id: yup.number().notRequired(),
    title: yup
      .string()
      .max(100, translate('errors.max_length', { max: 100 }))
      .required(translate('errors.required.title')),
    content: yup
      .string()
      .max(1000, translate('errors.max_length', { max: 1000 }))
      .required(translate('errors.required.title')),
  })
  .required();
export type llitwFormState = yup.InferType<typeof llitwFormSchema>;

export type FormState = {
  id?: number | null;
  title: string;
  content: string;
};
