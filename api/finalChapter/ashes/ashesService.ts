import { createMutation, createQuery } from 'react-query-kit';
import { client } from '../../common';
import type { ReqParams, ResData } from './ashesTypes';

export const useGetAshes = () =>
  createQuery({
    queryKey: ['ashes'],
    fetcher: async () => {
      const res = await client.get<ResData>(`/finalChapter/get_ashes`);
      return res.data;
    },
  });

export const useCreateAshes = createMutation({
  mutationFn: async (req: ReqParams) => {
    const res = await client.post<{ id: number }>(
      `/finalChapter/create_ashes`,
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
