import * as yup from 'yup';
import { translate } from '@/lib';

export const DYTSFormSchema = yup
  .object({
    id: yup.number().notRequired(),
    content: yup
      .string()
      .max(1000, translate('post.textAreaField.maxLength', { max: 1000 }))
      .required(translate('errors.required.title')),
    updated_at: yup.string().required(''),
  })
  .required();

export type DYTSFormState = yup.InferType<typeof DYTSFormSchema>;

export type FormState = {
  id?: number | null;
  content: string;
  updated_at: string;
};
