import * as yup from 'yup';
import { translate } from '@/lib';
import { yupResolver } from '@hookform/resolvers/yup';
export const getLIFormDefaultValues = () => {
  return {
    id: null,
    content: '',
    updated_at: '',
  };
};

export const getLIFormYupResolver = () => yupResolver(LIFormSchema);
export const LIFormSchema = yup
  .object({
    id: yup.number().notRequired(),
    content: yup
      .string()
      .max(1000, translate('errors.max_length', { max: 1000 }))
      .required(translate('errors.required.title')),
    updated_at: yup.string().required(''),
  })
  .required();

export type LIFormState = yup.InferType<typeof LIFormSchema>;

export type FormState = {
  id?: number | null;
  content: string;
  updated_at: string;
};
