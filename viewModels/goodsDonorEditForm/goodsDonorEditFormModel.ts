import * as yup from 'yup';
import { translate } from '@/lib';
export const gdFormSchema = yup
  .object({
    id: yup.number().notRequired(),

    image_url_1: yup.string().optional(),
    image_url_2: yup.string().optional(),
    image_url_3: yup.string().optional(),
    goods_info: yup
      .string()
      .max(255, translate('errors.max_length', { max: 255 }))
      .required(translate('errors.required.title')),
    donor_organization: yup
      .string()
      .max(100, translate('errors.max_length', { max: 100 }))
      .required(translate('errors.required.title')),
  })
  .required();

export type gdFormState = yup.InferType<typeof gdFormSchema>;

export type FormState = {
  id?: number | null;
  image_url_1?: string;
  image_url_2?: string;
  image_url_3?: string;
  goods_info: string;
  donor_organization: string;
};
