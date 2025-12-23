import { createMutation, createQuery } from 'react-query-kit';
import { client } from '../../common';
import type { ReqParams, ResData } from './epitaphTypes';
export const useGetEpitaph = (is_dead: boolean, deadUserID: string) =>
  createQuery({
    queryKey: ['epitaph', 'is_dead', is_dead, deadUserID],

    fetcher: async () => {
      const res = await client.get<Array<ResData>>(
        `/ploc/get_epitaph${is_dead ? '?deaduserID=' + deadUserID : ''}`,
      );
      return res.data;
    },
  });

export const useGetEpitaphById = (id: string, rand: string) =>
  createQuery({
    queryKey: ['epitaph', 'byId', id, rand],
    fetcher: async () => {
      const res = await client.get<ResData>(`/ploc/get_single_epitaph/${id}`);
      return res.data;
    },
  });

export const useCreateEpitaph = createMutation({
  mutationFn: async (req: Omit<ReqParams, 'id'>) => {
    delete req.reqBody.id;

    const res = await client.post<{ id: number }>(
      `/ploc/create_epitaph`,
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

export const useEditEpitaph = createMutation({
  mutationFn: async (req: ReqParams) => {
    delete req.reqBody.id;

    const res = await client.put<ResData>(
      `/ploc/edit_epitaph/${req.id}`,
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

export const useDelEpitaph = createMutation({
  mutationFn: async (req: { id: number }) => {
    const res = await client.delete<ResData>(`/ploc/delete_epitaph/${req.id}`);
    return res.data;
  },
});
