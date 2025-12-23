import * as yup from 'yup';
import { ADidArrangeType } from '@/api/finalChapter/finalChapter/finalChapterTypes';
import { translate } from '@/lib';

export const aFormSchema = yup
  .object({
    did_arrange: yup
      .mixed<ADidArrangeType>()
      .oneOf(Object.values(ADidArrangeType))
      .required(''),
    notes: yup
      .string()
      .max(1000, translate('errors.max_length', { max: 1000 }))
      .when('did_arrange', {
        is: 'NOT_YET',
        then: schema => schema.optional(),
        otherwise: schema => schema.optional(),
      }),
    custom: yup
      .string()
      .max(100, translate('post.textAreaField.maxLength', { max: 100 }))
      .optional(),
    updated_at: yup.string().required(''),
  })
  .required();

export type aFormState = yup.InferType<typeof aFormSchema>;

export type FormState = {
  did_arrange: ADidArrangeType; // Use the enum directly
  notes?: string;
  custom?: string;
  updated_at: string;
};
export type ATYPE = {
  value: `CB` | `SAITGOR` | `SAOTS` | `CR` | `NOT_YET` | `CUSTOM`;
  label: string;
  isMore: boolean;
  moreLink?: string;
  eventId?: string;
};
