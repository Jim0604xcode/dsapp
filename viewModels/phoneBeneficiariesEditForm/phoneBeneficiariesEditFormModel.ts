import * as yup from 'yup';
import { BeneficiaryType } from '@/api/shareLove/userBeneficiaries/userBeneficiariesTypes';
import { translate } from '@/lib';

export const ubFormSchema = yup
  .object({
    id: yup.number().notRequired(),
    beneficiary_type: yup
      .mixed()
      .oneOf(Object.values(BeneficiaryType))
      .required(translate('errors.required.title')),
    platform_or_company: yup
      .string()
      .max(100, translate('errors.max_length', { max: 100 }))
      .required(translate('errors.required.title')),
    first_name: yup
      .string()
      .max(50, translate('errors.max_length', { max: 50 }))
      .required(translate('errors.required.title')),
    last_name: yup
      .string()
      .max(100, translate('errors.max_length', { max: 100 }))
      .required(translate('errors.required.title')),
    contact_country_code: yup
      .string()
      .max(100, translate('errors.max_length', { max: 100 }))
      .required(translate('errors.required.title')),
    contact_number: yup
      .string()
      .max(100, translate('errors.max_length', { max: 100 }))
      .required(translate('errors.required.title')),

    relation: yup
      .string()
      .max(50, translate('errors.max_length', { max: 50 }))
      .required(translate('errors.required.title')),
  })
  .required();
export type ubFormState = yup.InferType<typeof ubFormSchema>;
