import { translate } from '@/lib';
import * as yup from 'yup';

export const baFormSchema = yup
  .object({
    id: yup.number().notRequired(),
    bank_account_name: yup
      .string()
      .max(100, translate('post.textAreaField.maxLength', { max: 100 }))
      .required(translate('post.textAreaField.required')),
    bank_account_number: yup
      .string()
      .max(100, translate('post.textAreaField.maxLength', { max: 100 }))
      .required(translate('post.textAreaField.required')),
    currency: yup.string().required(translate('post.textAreaField.required')),
  })
  .required();
export type baFormState = yup.InferType<typeof baFormSchema>;

export type FormState = {
  id?: number | null;
  bank_account_name: string;
  bank_account_number: string;
  currency: string;
};
