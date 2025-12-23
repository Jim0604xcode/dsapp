import { translate } from '@/lib';
import * as yup from 'yup';
export const uiFormSchema = yup
  .object({
    id: yup.number().notRequired(),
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

export type FormStatePutByUIMeta = {
  id?: number | null;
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
