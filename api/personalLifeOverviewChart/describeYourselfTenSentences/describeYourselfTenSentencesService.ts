import { createMutation, createQuery } from 'react-query-kit';
import { client } from '../../common';
import type { ReqParams, ResData } from './describeYourselfTenSentencesTypes';
export const useGetDYTS = (
  is_dead: boolean,
  deadUserID: string,
  rand: string,
) =>
  createQuery({
    queryKey: ['DYTS', 'is_dead', is_dead, deadUserID, rand],

    fetcher: async () => {
      const res = await client.get<Array<ResData>>(
        `/ploc/get_describe_yourself_ten_sentences${is_dead ? '?deaduserID=' + deadUserID : ''}`,
      );
      return res.data;
    },
  });

export const useGetDYTSById = (id: string, rand: string) =>
  createQuery({
    queryKey: ['DYTS', 'byId', id, rand],

    fetcher: async () => {
      const res = await client.get<ResData>(
        `/ploc/get_single_describe_yourself_ten_sentences/${id}`,
      );
      return res.data;
    },
    enabled: id !== 'null',
  });

export const useCreateDYTS = createMutation({
  mutationFn: async (req: Omit<ReqParams, 'id'>) => {
    delete req.reqBody.id;

    const res = await client.post<{ id: number }>(
      `/ploc/create_describe_yourself_ten_sentences`,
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

export const useEditDYTS = createMutation({
  mutationFn: async (req: ReqParams) => {
    delete req.reqBody.id;

    const res = await client.put<ResData>(
      `/ploc/edit_describe_yourself_ten_sentences/${req.id}`,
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

export const useDelDYTS = createMutation({
  mutationFn: async (req: { id: number }) => {
    const res = await client.delete<ResData>(
      `/ploc/delete_describe_yourself_ten_sentences/${req.id}`,
    );
    return res.data;
  },
});
