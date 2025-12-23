/* eslint-disable */
import { createMutation, createQuery } from 'react-query-kit';
import { client } from '../../common';
import type { ReqParams, ResData } from './medicalPreferenceTypes';

export const useGetMedicalPreference = () =>
  createQuery({
    queryKey: ['medicalPreference'],
    fetcher: async () => {
      const res = await client.get<ResData>(
        `/finalChapter/get_medical_preference`,
      );
      return res.data;
    },
  });

export const useCreateMedicalPreference = createMutation({
  mutationFn: async (req: ReqParams) => {
    const res = await client.post<{ id: number }>(
      `/finalChapter/create_medical_preference`,
      req.reqBody,
      {
        headers: {
          'Content-Type': 'application/json',
        },
      },
    );
    return res.data;
  },
});
