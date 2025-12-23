import { createMutation, createQuery } from 'react-query-kit';
import { client } from '../../common';
import type { ReqParams, ResData } from './familyOfficeTypes';
export const useGetFamilyOffice = (deadUserID: string | undefined) =>
  createQuery({
    queryKey: ['familyOffice', deadUserID ? deadUserID : 'self'],

    fetcher: async () => {
      const res = await client.get<Array<ResData>>(
        `/llitw/get/family_office${deadUserID ? '?deaduserID=' + deadUserID : ''}`,
      );
      return res.data;
    },
  });

export const useCreateFamilyOffice = createMutation({
  mutationFn: async (req: ReqParams) => {
    delete req.reqBody.id;
    const res = await client.post<{ id: number }>(
      `/llitw/create/family_office`,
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

export const useEditFamilyOffice = createMutation({
  mutationFn: async (req: ReqParams) => {
    delete req.reqBody.id;
    const res = await client.put<ResData>(
      `/llitw/edit/family_office/${req.id}`,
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

// export const useDeleteFamilyOffice = createMutation({
//   mutationFn: async (req: { id: number }) => {
//     const res = await client.delete<boolean>(
//       `/llitw/del/family_office/${req.id}`,
//     );
//     return res.data;
//   },
// });
