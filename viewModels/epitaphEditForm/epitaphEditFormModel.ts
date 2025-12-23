import * as yup from 'yup';
import { translate } from '@/lib';
import { yupResolver } from '@hookform/resolvers/yup';
export const getEpitaphFormDefaultValues = () => {
  return {
    id: null,
    content: '',
    updated_at: '',
  };
};

export const getEpitaphFormYupResolver = () => yupResolver(epitaphFormSchema);
export const epitaphFormSchema = yup
  .object({
    id: yup.number().notRequired(),
    content: yup
      .string()
      .max(1000, translate('errors.max_length', { max: 1000 }))
      .required(translate('errors.required.title')),
    updated_at: yup.string().required(''),
  })
  .required();

export type epitaphFormState = yup.InferType<typeof epitaphFormSchema>;

export type FormState = {
  id?: number | null;
  content: string;
  updated_at: string;
};
