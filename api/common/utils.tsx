import type {
  GetNextPageParamFunction,
  GetPreviousPageParamFunction,
} from '@tanstack/react-query';

import type { ApiErrorResponseModel, PaginateQuery } from '../types';
import moment from 'moment';

type KeyParams = {
  [key: string]: unknown;
};
export const DEFAULT_LIMIT = 10;

export function getQueryKey<T extends KeyParams>(key: string, params?: T) {
  return [key, ...(params ? [params] : [])];
}

// for infinite query pages  to flatList data
export function normalizePages<T>(pages?: PaginateQuery<T>[]): T[] {
  return pages
    ? pages.reduce((prev: T[], current) => [...prev, ...current.items], [])
    : [];
}

// a function that accept a url and return params as an object
export function getUrlParameters(
  url: string | null,
): { [k: string]: string } | null {
  if (url === null) {
    return null;
  }
  const regex = /[?&]([^=#]+)=([^&#]*)/g;
  const params: { [key: string]: string } = {}; // Changed from 'let' to 'const' and added type

  let match;
  while ((match = regex.exec(url))) {
    if (match[1] !== null) {
      params[match[1]] = match[2];
    }
  }
  return params;
}

// Updated for page number-based pagination
export const getNextPageParam: GetNextPageParamFunction<
  unknown,
  PaginateQuery<unknown>
> = lastPage => {
  // Check if we're on the last page
  if (lastPage.current_page >= lastPage.total_pages) {
    return null; // No more pages
  }
  // Return the next page number
  return lastPage.current_page + 1;
};

// Updated for page number-based pagination
export const getPreviousPageParam: GetPreviousPageParamFunction<
  unknown,
  PaginateQuery<unknown>
> = firstPage => {
  // Check if we're on the first page
  if (firstPage.current_page <= 1) {
    return null; // No previous pages
  }
  // Return the previous page number
  return firstPage.current_page - 1;
};

export const getImageMimeType = (uri: string): string => {
  const extension = uri.split('.').pop()?.toLowerCase();
  switch (extension) {
    case 'jpg':
    case 'jpeg':
      return 'image/jpeg';
    case 'png':
      return 'image/png';
    case 'gif':
      return 'image/gif';
    case 'bmp':
      return 'image/bmp';
    case 'webp':
      return 'image/webp';
    default:
      return 'application/octet-stream'; // Default fallback
  }
};

export const formatDateForApi = (dateString: string) => {
  const date = new Date(dateString);
  return moment(date).format('DD-MM-YYYY');
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const buildQueryParams = (params: Record<string, any>): string => {
  const queryParams = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (Array.isArray(value)) {
      value.forEach(v => queryParams.append(key, String(v)));
    } else {
      queryParams.append(key, String(value));
    }
  }
  return queryParams.toString();
};

export const isInvalidToken = (error: ApiErrorResponseModel) => {
  if (error) {
    return error.statusCode === 401 || error.statusCode === 403;
  }
  return false;
};
