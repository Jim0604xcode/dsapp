/* eslint-disable */
import * as yup from 'yup';
import { MPDidArrangeType } from '@/api/finalChapter/finalChapter/finalChapterTypes';
import { translate } from '@/lib';

export const mpFormSchema = yup
  .object({
    did_arrange: yup
      .mixed<MPDidArrangeType>()
      .oneOf(Object.values(MPDidArrangeType))
      .required(''),
    notes: yup
      .string()
      .max(1000, translate('post.textAreaField.maxLength', { max: 1000 }))
      .when('did_arrange', {
        is: (value: MPDidArrangeType) =>
          value !== 'NOT_DID' && value !== 'NOT_YET',
        then: schema => schema.optional(),
        otherwise: schema => schema.optional(),
      }),
    updated_at: yup.string().required(''),
  })
  .required();

export type mpFormState = yup.InferType<typeof mpFormSchema>;

export type FormState = {
  did_arrange: MPDidArrangeType; // Use the enum directly
  notes?: string;
  updated_at: string;
};
export type MPTYPE = {
  value: `DID` | `NOT_DID` | `NOT_YET`;
  label: string;
  isMore: boolean;
  moreLink?: string;
  eventId?: string;
};
