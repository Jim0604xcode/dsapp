import { createMutation, createQuery } from 'react-query-kit';
import { client } from '../../common';
import type { ReqParams, ResData } from './organsDonorTypes';
export const useGetOrgansDonor = (is_dead: boolean, deadUserID: string) =>
  createQuery({
    queryKey: ['organsDonor', 'is_dead', is_dead, deadUserID],
    fetcher: async () => {
      const res = await client.get<Array<ResData>>(
        `/llitw/get/organs_donor${is_dead ? '?deaduserID=' + deadUserID : ''}`,
      );
      return res.data;
    },
  });

export const useCreateOrgansDonor = createMutation({
  mutationFn: async (req: Omit<ReqParams, 'id'>) => {
    delete req.reqBody.id;

    const res = await client.post<{ id: number }>(
      `/llitw/create/organs_donor`,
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

export const useEditOrgansDonor = createMutation({
  mutationFn: async (req: ReqParams) => {
    delete req.reqBody.id;

    const res = await client.put<ResData>(
      `/llitw/edit/organs_donor/${req.id}`,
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
