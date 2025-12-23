import { client } from '../../common/client';
import { ResData } from './userInheritorTypes';

export const getUserInheritorDataByJwt = async (
  id: string,
): Promise<ResData[]> => {
  try {
    const res = await client.get<ResData[]>(
      `/llitw/get/user_inheritor_by_jwt/${id}`,
    );
    return res.data || [];
  } catch (error) {
    console.error('Error fetching inheritor data:', error);
    return [];
  }
};

export const submitInheritorResponse = async (
  id: string,
  status: 'ACCEPT' | 'REJECT',
) => {
  try {
    const res = await client.put<{ uid: number }>(
      `/llitw/edit/user_inheritor/${id}`,
      { inviate_status: status },
      {
        headers: {
          'Content-Type': 'application/json',
        },
      },
    );
    return res.data;
  } catch (error) {
    console.error(`Error submitting ${status} response:`, error);
    throw error;
  }
};
