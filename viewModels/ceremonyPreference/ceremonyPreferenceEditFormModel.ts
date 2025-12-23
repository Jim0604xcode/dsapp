import * as yup from 'yup';
import { CPDidArrangeType } from '@/api/finalChapter/finalChapter/finalChapterTypes';
import { translate } from '@/lib';
export const cpFormSchema = yup
  .object({
    did_arrange: yup
      .mixed<CPDidArrangeType>()
      .oneOf(Object.values(CPDidArrangeType))
      .required(''),
    notes: yup
      .string()
      .max(1000, translate('post.textAreaField.maxLength', { max: 1000 }))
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

export type cpFormState = yup.InferType<typeof cpFormSchema>;

export type FormState = {
  did_arrange: CPDidArrangeType; // Use the enum directly
  notes?: string;
  custom?: string;
  updated_at: string;
};

export type CPTYPE = {
  value: `BUDDHISM` | `TAOISM` | `CHRISTIANITY` | `NOT_YET` | `CUSTOM`;
  label: string;
  isMore: boolean;
  moreLink?: string;
  eventId?: string;
};
