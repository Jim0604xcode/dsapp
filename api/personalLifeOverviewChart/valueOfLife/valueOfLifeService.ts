import { createMutation, createQuery } from 'react-query-kit';
import { client } from '../../common';
import type { ReqParams, ResData } from './valueOfLifeTypes';
export const useGetVOL = (is_dead: boolean, deadUserID: string) =>
  createQuery({
    queryKey: ['VOL', 'is_dead', is_dead, deadUserID],

    fetcher: async () => {
      const res = await client.get<Array<ResData>>(
        `/ploc/get_value_of_life${is_dead ? '?deaduserID=' + deadUserID : ''}`,
      );
      return res.data;
    },
  });

export const useGetVOLById = (id: string, rand: string) =>
  createQuery({
    queryKey: ['VOL', 'byId', id, rand],

    fetcher: async () => {
      const res = await client.get<ResData>(
        `/ploc/get_single_value_of_life/${id}`,
      );
      return res.data;
    },
  });

export const useCreateVOL = createMutation({
  mutationFn: async (req: Omit<ReqParams, 'id'>) => {
    delete req.reqBody.id;

    const res = await client.post<{ id: number }>(
      `/ploc/create_value_of_life`,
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

export const useEditVOL = createMutation({
  mutationFn: async (req: ReqParams) => {
    delete req.reqBody.id;

    const res = await client.put<ResData>(
      `/ploc/edit_value_of_life/${req.id}`,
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

export const useDelVOL = createMutation({
  mutationFn: async (req: { id: number }) => {
    const res = await client.delete<ResData>(
      `/ploc/delete_value_of_life/${req.id}`,
    );
    return res.data;
  },
});
