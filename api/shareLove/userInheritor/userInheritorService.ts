import { createMutation, createQuery } from 'react-query-kit';
import { client } from '../../common';
import type {
  ReqParams,
  ReqParamsPutByUIMeta,
  ReqParamsPutByWaiting,
  ResData,
  ResData_by_accept,
  UserInheritorResponseData,
} from './userInheritorTypes';
// pass_away_info
export const useGetUserInheritorByAccept = (
  is_dead: boolean,
  deadUserID: string,
) =>
  createQuery({
    queryKey: ['inheritor', 'byAccept', 'is_dead', is_dead, deadUserID],
    fetcher: async () => {
      const res = await client.get<Array<ResData_by_accept>>(
        `/llitw/get/user_inheritor_by_accept${is_dead ? '?deaduserID=' + deadUserID : ''}`,
      );
      return res.data;
    },
  });

// inheritor Waiting Form
export const useGetUserInheritorByJwt = (jwt: string) =>
  createQuery({
    queryKey: ['inheritor', 'byPhone'],
    fetcher: async () => {
      const res = await client.get<Array<ResData>>(
        `/llitw/get/user_inheritor_by_jwt/${jwt}`,
      );

      return res.data;
    },
  });

// userInheritor
export const useGetUserInheritor = createQuery({
  queryKey: ['inheritor'],
  fetcher: async () => {
    const res = await client.get<UserInheritorResponseData>(
      `/llitw/get/user_inheritor`,
    );
    console.log('res.data', res.data);
    return res.data;
  },
});

// userInheritorEditForm
export const useGetSingleUserInheritor = (id: string, rand: string) =>
  createQuery({
    queryKey: ['inheritor', 'byId', id, rand],
    fetcher: async () => {
      const res = await client.get<Array<ResData>>(
        `/llitw/get/user_inheritor_by_id/${id}`,
      );
      return res.data;
    },
  });

export const useCreateUserInheritor = createMutation({
  mutationFn: async (req: Omit<ReqParams, 'id'>) => {
    delete req.reqBody.id;

    const res = await client.post<UserInheritorResponseData>(
      `/llitw/create/user_inheritor`,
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

export const useEditUserInheritorMeta = createMutation({
  mutationFn: async (req: ReqParamsPutByUIMeta) => {
    delete req.reqBody.id;

    const res = await client.put<boolean>(
      `/llitw/edit/user_inheritor_meta/${req.id}`,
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

export const useEditUserInheritor = createMutation({
  mutationFn: async (req: ReqParamsPutByWaiting) => {
    const res = await client.put<{ uid: number }>(
      `/llitw/edit/user_inheritor/${req.jwt}`,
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

export const useDelUserInheritor = createMutation({
  mutationFn: async (req: { id: number }) => {
    const res = await client.delete<{ isSuccess: boolean; errCode: string }>(
      `/llitw/del/user_inheritor/${req.id}`,
    );
    return res.data;
  },
});
