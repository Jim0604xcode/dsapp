import { translate } from '@/lib';
import * as yup from 'yup';

export const confidentialEventFormSchema = yup
  .object({
    id: yup.number().notRequired(),
    event_name: yup
      .string()
      .max(100, translate('post.textAreaField.maxLength', { max: 100 }))
      .required(translate('post.textAreaField.required')),
    event_details: yup
      .string()
      .max(2000, translate('post.textAreaField.maxLength', { max: 2000 }))
      .required(translate('post.textAreaField.required')),
  })
  .required();
export type confidentialEventFormState = yup.InferType<
  typeof confidentialEventFormSchema
>;

export type FormState = {
  id?: number | null;
  event_name: string;
  event_details: string;
};
