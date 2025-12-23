/* eslint-disable */
import { createMutation, createQuery } from 'react-query-kit';
import { client } from '../../common';
import type { ReqParams, ResData } from './palliativeCareTypes';

export const useGetPalliativeCare = () =>
  createQuery({
    queryKey: ['palliativeCare'],
    fetcher: async () => {
      const res = await client.get<ResData>(
        `/finalChapter/get_palliative_care`,
      );
      return res.data;
    },
  });

export const useCreatePalliativeCare = createMutation({
  mutationFn: async (req: ReqParams) => {
    const res = await client.post<{ id: number }>(
      `/finalChapter/create_palliative_care`,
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
