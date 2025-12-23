import { createMutation, createQuery } from 'react-query-kit';
import { client } from '../../common';
import type { ReqParams, ResData } from './coffinTypes';

export const useGetCoffin = () =>
  createQuery({
    queryKey: ['coffin'],
    fetcher: async () => {
      const res = await client.get<ResData>(`/finalChapter/get_coffin`);
      return res.data;
    },
  });

export const useCreateCoffin = createMutation({
  mutationFn: async (req: ReqParams) => {
    const res = await client.post<{ id: number }>(
      `/finalChapter/create_coffin`,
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
