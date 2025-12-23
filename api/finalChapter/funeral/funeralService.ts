import { createMutation, createQuery } from 'react-query-kit';
import { client } from '../../common';
import type { ReqParams, ResData } from './funeralTypes';

export const useGetFuneral = () =>
  createQuery({
    queryKey: ['funeral'],
    fetcher: async () => {
      const res = await client.get<ResData>(`/finalChapter/get_funeral`);
      return res.data;
    },
  });

export const useCreateFuneral = createMutation({
  mutationFn: async (req: ReqParams) => {
    const res = await client.post<{ id: number }>(
      `/finalChapter/create_funeral`,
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
