import * as yup from 'yup';
export const FHSFormSchema = yup
  .object({
    id: yup.number().notRequired(),
    picture: yup.string().required(''),
    ago: yup.number().min(0).required(''),
    updated_at: yup.string().required(''),
  })
  .required();

export type FHSFormState = yup.InferType<typeof FHSFormSchema>;

export type FormState = {
  id?: number | null;
  picture: string;
  ago: number;
  updated_at: string;
};
