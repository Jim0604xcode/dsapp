/* eslint-disable */
import * as yup from 'yup';
import { ArrangeType } from '@/api/shareLove/organsDonor/organsDonorTypes';
import { translate } from '@/lib';
export const odFormSchema = yup
  .object({
    id: yup.number().notRequired(),
    did_arrange_organ_donor: yup
      .mixed<ArrangeType>()
      .oneOf(Object.values(ArrangeType)),
    contact_organization: yup
      .string()
      .max(100, translate('errors.max_length', { max: 100 }))

      .when('did_arrange_organ_donor', {
        is: (value: ArrangeType) => value !== 'NO' && value !== 'NOT_YET',
        then: schema => schema.required(translate('errors.required.title')),
        otherwise: schema => schema.optional(),
      }),
    comment: yup
      .string()
      .max(1000, translate('errors.max_length', { max: 1000 })),
  })
  .required();

export type odFormState = yup.InferType<typeof odFormSchema>;

export type FormState = {
  id?: number | null;
  did_arrange_organ_donor: ArrangeType; // Use the enum directly
  contact_organization?: string;
  comment?: string;
};
