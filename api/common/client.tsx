// TODO: Remove eslint-disable once this file is complete
/* eslint-disable */
import { ApiErrorResponseModel, ApiSuccessResponseModel } from '../types';
import { isInvalidToken } from './utils';
import { showForceLogoutPrompt } from '@/utils/errorUtils';
import store from '@/store';
import { authService } from '@/lib/auth/authgear';

const BASE_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

interface FetchOptions extends RequestInit {
  params?: Record<string, string>;
}

interface ClientOptions {
  baseURL?: string;
  headers?: HeadersInit;
}

class FetchClient {
  baseURL: string;
  defaultHeaders: HeadersInit;

  constructor(options: ClientOptions = {}) {
    this.baseURL = options.baseURL || '';
    this.defaultHeaders = options.headers || {};
  }

  async request<T>(
    endpoint: string,
    options: FetchOptions = {},
  ): Promise<ApiSuccessResponseModel<T>> {
    const { params, ...fetchOptions } = options;

    let url = this.baseURL + endpoint;
    if (params) {
      const queryParams = new URLSearchParams();
      Object.entries(params).forEach(([key, value]) => {
        queryParams.append(key, value);
      });
      url += `?${queryParams.toString()}`;
    }

    const headers = {
      ...this.defaultHeaders,
      ...(options.headers || {}),
    };
    await authService.refreshAccessTokenIfNeeded();

    const token = authService.jwtToken;
    console.log(token)
    if (token) {
      if (headers instanceof Headers) {
        headers.append('X-JWT-Token', `Bearer ${token}`);
      } else if (Array.isArray(headers)) {
        headers.push(['X-JWT-Token', `Bearer ${token}`]);
      } else {
        (headers as Record<string, string>)['X-JWT-Token'] = `Bearer ${token}`;
      }
    }

    const response = await fetch(url, {
      ...fetchOptions,
      headers,
    });

    if (!response.ok) {
      try {
        const errorData = (await response.json()) as ApiErrorResponseModel;
        if (isInvalidToken(errorData)) {
          store.getActions().auth.errorLogout({ errorCode: 'invalid_token' });

          return {
            status: 'error',
            statusCode: 401,
            data: null,
            requestId: '',
          } as ApiSuccessResponseModel<T>;
        }
        throw errorData;
      } catch (error) {
        if (error instanceof Error) {
          throw new Error(response.status.toString());
        }
        throw error;
      }
    }

    const data = await response.json();

    if (
      data &&
      typeof data === 'object' &&
      'status' in data &&
      'statusCode' in data &&
      'data' in data &&
      'requestId' in data
    ) {
      const typedResponse = data as ApiSuccessResponseModel<T>;
      return typedResponse;
    }
    return data;
  }

  async get<T>(
    endpoint: string,
    params?: Record<string, string>,
  ): Promise<ApiSuccessResponseModel<T>> {
    return this.request<T>(endpoint, {
      method: 'GET',
      params,
    });
  }

  async post<T>(
    endpoint: string,
    data?: any,
    options?: FetchOptions,
  ): Promise<ApiSuccessResponseModel<T>> {
    const isFormData =
      typeof FormData !== 'undefined' && data instanceof FormData;

    return this.request<T>(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': isFormData ? 'multipart/form-data' : 'application/json',
        ...(options?.headers || {}),
      },
      body: isFormData ? data : data ? JSON.stringify(data) : undefined,
      ...(options || {}),
    });
  }

  async put<T>(
    endpoint: string,
    data?: any,
    options?: FetchOptions,
  ): Promise<ApiSuccessResponseModel<T>> {
    const isFormData =
      typeof FormData !== 'undefined' && data instanceof FormData;

    return this.request<T>(endpoint, {
      method: 'PUT',
      headers: {
        'Content-Type': isFormData ? 'multipart/form-data' : 'application/json',
        ...(options?.headers || {}),
      },
      body: isFormData ? data : data ? JSON.stringify(data) : undefined,
      ...(options || {}),
    });
  }

  async delete<T>(
    endpoint: string,
    options?: FetchOptions,
  ): Promise<ApiSuccessResponseModel<T>> {
    return this.request<T>(endpoint, {
      method: 'DELETE',
      ...(options || {}),
    });
  }
}

export const client = new FetchClient({
  baseURL: BASE_URL,
  headers: {
    Authorization: `APPCODE ${process.env.EXPO_PUBLIC_AUTHORIZATION_APP_CODE}`,
  },
});
