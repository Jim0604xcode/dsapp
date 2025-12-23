import * as yup from 'yup';
import { translate } from '@/lib';
import { yupResolver } from '@hookform/resolvers/yup';
import { isSameDateOrBefore } from '@/utils/moment';
export const getUtFormDefaultValues = () => {
  return {
    did_family_office: false,
    did_family_office_date: '',
    family_office_name: '',
    registeration_address: '',
    contact_person: '',
    mobile: '',
    comment: '',
  };
};
export const getUtFormYupResolver = () => yupResolver(foFormSchema);
export const foFormSchema = yup
  .object({
    id: yup.number().notRequired(),
    did_family_office: yup.boolean().required(''),
    did_family_office_date: yup.string().when('did_family_office', {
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

    family_office_name: yup
      .string()
      .max(100, translate('errors.max_length', { max: 100 }))
      .when('did_family_office', {
        is: (value: boolean) => value === true,
        then: schema => schema.required(translate('errors.required.title')),
        otherwise: schema => schema.optional().nullable(),
      }),

    registeration_address: yup
      .string()
      .max(1000, translate('errors.max_length', { max: 1000 }))
      .optional()
      .nullable(),
    contact_person: yup
      .string()
      .max(100, translate('errors.max_length', { max: 100 }))
      .when('did_family_office', {
        is: (value: boolean) => value === true,
        then: schema => schema.required(translate('errors.required.title')),
        otherwise: schema => schema.optional().nullable(),
      }),
    mobile: yup
      .string()
      .max(100, translate('errors.max_length', { max: 100 }))
      .when('did_family_office', {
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

export type foFormState = yup.InferType<typeof foFormSchema>;
