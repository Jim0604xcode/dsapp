import { translate } from '@/lib';
import * as yup from 'yup';
export const uiFormSchema = yup
  .object({
    id: yup.number().notRequired(),
    first_name: yup
      .string()
      .max(50, translate('errors.max_length', { max: 50 }))
      .required(translate('errors.required.title')),
    last_name: yup
      .string()
      .max(100, translate('errors.max_length', { max: 100 }))
      .required(translate('errors.required.title')),
    callingCode: yup.string().required(translate('errors.required.title')),
    phone_number: yup
      .string()
      .max(100, translate('errors.max_length', { max: 100 }))
      .when('callingCode', {
        is: '+852',
        then: schema => schema.matches(/^\d{8}$/, translate('errors.phone.hk')),
        otherwise: schema =>
          schema.when('callingCode', {
            is: '+86',
            then: schema =>
              schema.matches(/^\d{11}$/, translate('errors.phone.cn')),
            otherwise: schema =>
              schema.when('callingCode', {
                is: '+1',
                then: schema =>
                  schema.matches(/^\d{10}$/, translate('errors.phone.us')),
                otherwise: schema =>
                  schema.matches(
                    /^\d{5,15}$/,
                    translate('errors.phone.general'),
                  ),
              }),
          }),
      })
      .required(translate('errors.required.title')),

    LB: yup.boolean().required(translate('errors.required.title')),
    OP: yup.boolean().required(translate('errors.required.title')),
    LET: yup.boolean().required(translate('errors.required.title')),
    SB: yup.boolean().required(translate('errors.required.title')),
    HM: yup.boolean().required(translate('errors.required.title')),
    MTS: yup.boolean().required(translate('errors.required.title')),
    LS: yup.boolean().required(translate('errors.required.title')),
    FC: yup.boolean().required(translate('errors.required.title')),
    PE: yup.boolean().required(translate('errors.required.title')),
  })
  .required();
export type uiFormState = yup.InferType<typeof uiFormSchema>;

export type FormState = {
  id?: number | null;
  sender_name: string;
  first_name: string;
  last_name: string;
  phone_number: string;
  LB: boolean;
  OP: boolean;
  LET: boolean;
  SB: boolean;
  HM: boolean;
  MTS: boolean;
  LS: boolean;
  FC: boolean;
  PE: boolean;
};
