import { createMutation, createQuery } from 'react-query-kit';
import { client } from '../../common';
import type { ReqParams, ResData } from './propertyTypes';
export const useGetProperty = (is_dead: boolean, deadUserID: string) =>
  createQuery({
    queryKey: ['property', 'is_dead', is_dead, deadUserID],

    fetcher: async () => {
      const res = await client.get<Array<ResData>>(
        `/sb/get_property${is_dead ? '?deaduserID=' + deadUserID : ''}`,
      );
      return res.data;
    },
  });

export const useGetPropertyById = (
  id: string,
  is_dead: boolean,
  deadUserID: string,
  rand: string,
) =>
  createQuery({
    queryKey: ['property', 'byId', id, 'is_dead', is_dead, deadUserID, rand],

    fetcher: async () => {
      const res = await client.get<Array<ResData>>(
        `/sb/get_property/${id}${is_dead ? '?deaduserID=' + deadUserID : ''}`,
      );
      return res.data;
    },
    enabled: id !== '0', // Disable query if id is '0'
  });

export const useCreateProperty = createMutation({
  mutationFn: async (req: Omit<ReqParams, 'id'>) => {
    delete req.reqBody.id;

    const res = await client.post<{ id: number }>(
      `/sb/create_property`,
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

export const useEditProperty = createMutation({
  mutationFn: async (req: ReqParams) => {
    delete req.reqBody.id;

    const res = await client.put<ResData>(
      `/sb/edit_property/${req.id}`,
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

export const useDelProperty = createMutation({
  mutationFn: async (req: { id: number }) => {
    const res = await client.delete<ResData>(`/sb/delete_property/${req.id}`);
    return res.data;
  },
});
