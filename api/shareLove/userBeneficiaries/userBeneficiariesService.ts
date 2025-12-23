import { createMutation, createQuery } from 'react-query-kit';
import { client } from '../../common';
import type { ReqParams, ResData } from './userBeneficiariesTypes';
export const useGetBeneficiariesByCate = (
  cate: `PHONE` | `INSURANCE`,
  is_dead: boolean,
  deadUserID: string,
) =>
  createQuery({
    queryKey: [
      'beneficiaries',
      'byCategory',
      cate,
      'is_dead',
      is_dead,
      deadUserID,
    ],
    fetcher: async () => {
      const res = await client.get<Array<ResData>>(
        `/llitw/get/user_beneficiaries_by_cate/${cate}${is_dead ? '?deaduserID=' + deadUserID : ''}`,
      );
      return res.data;
    },
  });
export const useGetBeneficiariesById = (
  id: string,
  is_dead: boolean,
  deadUserID: string,
  rand: string,
) =>
  createQuery({
    queryKey: [
      'beneficiaries',
      'byId',
      id,
      'is_dead',
      is_dead,
      deadUserID,
      rand,
    ],

    fetcher: async () => {
      const res = await client.get<Array<ResData>>(
        `/llitw/get/user_beneficiaries_by_id/${id}${is_dead ? '?deaduserID=' + deadUserID : ''}`,
      );
      return res.data;
    },
    enabled: id !== '0', // Disable query if id is '0'
  });

export const useCreateBeneficiariesPhone = createMutation({
  mutationFn: async (req: Omit<ReqParams, 'id'>) => {
    delete req.reqBody.id;

    const res = await client.post<{ id: number }>(
      `/llitw/create/phone_beneficiaries`,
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
export const useCreateBeneficiariesInsurance = createMutation({
  mutationFn: async (req: Omit<ReqParams, 'id'>) => {
    delete req.reqBody.id;

    const res = await client.post<{ id: number }>(
      `/llitw/create/insurance_beneficiaries`,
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

export const useEditBeneficiariesPhone = createMutation({
  mutationFn: async (req: ReqParams) => {
    delete req.reqBody.id;

    const res = await client.put<ResData>(
      `/llitw/edit/phone_beneficiaries/${req.id}`,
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

export const useEditBeneficiariesInsurance = createMutation({
  mutationFn: async (req: ReqParams) => {
    delete req.reqBody.id;

    const res = await client.put<ResData>(
      `/llitw/edit/insurance_beneficiaries/${req.id}`,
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

export const useDelBeneficiaries = createMutation({
  mutationFn: async (req: { id: number }) => {
    const res = await client.delete<ResData>(
      `/llitw/del/user_beneficiaries/${req.id}`,
    );
    return res.data;
  },
});
