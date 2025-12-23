import { createMutation, createQuery } from 'react-query-kit';
import { client } from '../../common';
import type { ReqParams, ResData } from './lifeInsightsTypes';
export const useGetLI = (is_dead: boolean, deadUserID: string) =>
  createQuery({
    queryKey: ['LI', 'is_dead', is_dead, deadUserID],

    fetcher: async () => {
      const res = await client.get<Array<ResData>>(
        `/ploc/get_life_insights${is_dead ? '?deaduserID=' + deadUserID : ''}`,
      );
      return res.data;
    },
  });

export const useGetLIById = (id: string, rand: string) =>
  createQuery({
    queryKey: ['LI', 'byId', id, rand],

    fetcher: async () => {
      const res = await client.get<ResData>(
        `/ploc/get_single_life_insights/${id}`,
      );
      return res.data;
    },
  });

export const useCreateLI = createMutation({
  mutationFn: async (req: Omit<ReqParams, 'id'>) => {
    delete req.reqBody.id;

    const res = await client.post<{ id: number }>(
      `/ploc/create_life_insights`,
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

export const useEditLI = createMutation({
  mutationFn: async (req: ReqParams) => {
    delete req.reqBody.id;

    const res = await client.put<ResData>(
      `/ploc/edit_life_insights/${req.id}`,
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

export const useDelLI = createMutation({
  mutationFn: async (req: { id: number }) => {
    const res = await client.delete<ResData>(
      `/ploc/delete_life_insights/${req.id}`,
    );
    return res.data;
  },
});
