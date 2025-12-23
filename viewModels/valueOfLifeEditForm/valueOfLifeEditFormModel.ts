import { translate } from '@/lib';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
export const getVOLFormDefaultValues = () => {
  return {
    id: null,
    content: '',
    updated_at: '',
  };
};

export const getVOLFormYupResolver = () => yupResolver(VOLFormSchema);
export const VOLFormSchema = yup
  .object({
    id: yup.number().notRequired(),
    content: yup
      .string()
      .max(1000, translate('errors.max_length', { max: 1000 }))
      .required(translate('errors.required.title')),
    updated_at: yup.string().required(''),
  })
  .required();

export type VOLFormState = yup.InferType<typeof VOLFormSchema>;

export type FormState = {
  id?: number | null;
  content: string;
  updated_at: string;
};
