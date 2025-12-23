import * as yup from 'yup';
import { translate } from '@/lib';
import { yupResolver } from '@hookform/resolvers/yup';
import { isSameDateOrBefore } from '@/utils/moment';
export const getUtFormDefaultValues = () => {
  return {
    did_trust: false,
    did_trust_date: '',
    trust_name: '',
    contact_person: '',
    mobile: '',
    settlor: '',
    beneficiary: '',
    comment: '',
  };
};
export const getUtFormYupResolver = () => yupResolver(tFormSchema);

export const tFormSchema = yup
  .object({
    id: yup.number().notRequired(),
    did_trust: yup.boolean().required(''),
    did_trust_date: yup.string().when('did_trust', {
      is: (value: boolean) => value === true,
      then: schema =>
        schema
          .required(translate('errors.required.title'))
          .matches(/^\d{2}\/\d{2}\/\d{4}$/, translate('errors.date_format'))
          .test(
            'is-before-now',
            translate('errors.date_before_now'),
            function (value) {
              return isSameDateOrBefore(value);
            },
          ),
      otherwise: schema => schema.optional().nonNullable(),
    }),
    trust_name: yup
      .string()
      .max(100, translate('errors.max_length', { max: 100 }))
      .when('did_trust', {
        is: (value: boolean) => value === true,
        then: schema => schema.required(translate('errors.required.title')),
        otherwise: schema => schema.optional().nullable(),
      }),
    contact_person: yup
      .string()
      .max(100, translate('errors.max_length', { max: 100 }))
      .when('did_trust', {
        is: (value: boolean) => value === true,
        then: schema => schema.required(translate('errors.required.title')),
        otherwise: schema => schema.optional().nullable(),
      }),
    mobile: yup
      .string()
      .max(100, translate('errors.max_length', { max: 100 }))
      .optional()
      .nullable(),
    settlor: yup
      .string()
      .max(100, translate('errors.max_length', { max: 100 }))
      .optional()
      .nullable(),
    beneficiary: yup
      .string()
      .max(100, translate('errors.max_length', { max: 100 }))
      .when('did_trust', {
        is: (value: boolean) => value === true,
        then: schema => schema.required(translate('errors.required.title')),
        otherwise: schema => schema.optional().nullable(),
      }),
    comment: yup
      .string()
      .max(1000, translate('errors.max_length', { max: 1000 }))
      .optional()
      .nullable(),
  })
  .required();

export type tFormState = yup.InferType<typeof tFormSchema>;
