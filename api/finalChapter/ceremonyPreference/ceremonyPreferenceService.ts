import { createMutation, createQuery } from 'react-query-kit';
import { client } from '../../common';
import type { ReqParams, ResData } from './ceremonyPreferenceTypes';

export const useGetCeremonyPreference = () =>
  createQuery({
    queryKey: ['ceremonyPreference'],
    fetcher: async () => {
      const res = await client.get<ResData>(
        `/finalChapter/get_ceremony_preference`,
      );
      return res.data;
    },
  });

export const useCreateCeremonyPreference = createMutation({
  mutationFn: async (req: ReqParams) => {
    const res = await client.post<{ id: number }>(
      `/finalChapter/create_ceremony_preference`,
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
