import * as yup from 'yup';
import { translate } from '@/lib';

export const updateProfileSchema = yup
  .object({
    firstName: yup
      .string()
      .max(50, translate('errors.max_length', { max: 50 }))
      .required(translate('errors.required.title')),
    lastName: yup
      .string()
      .max(50, translate('errors.max_length', { max: 50 }))
      .required(translate('errors.required.title')),
    nickName: yup
      .string()
      .max(50, translate('errors.max_length', { max: 50 }))
      .required(translate('errors.required.title')),
    gender: yup.string().required(translate('errors.required.title')),
    birthday: yup.date().nullable(),
    photo: yup.string().optional(),
  })
  .required();

export type updateProfileState = yup.InferType<typeof updateProfileSchema>;

export type ProfileFormData = {
  firstName: string;
  lastName: string;
  nickName: string;
  gender: string;
  birthday: Date | null;
  photo: string;
};
