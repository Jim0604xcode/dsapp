export type PaginateQuery<T> = {
  total_items: number;
  total_pages: number;
  current_page: number;
  page_size: number;
  items: T[];
};

export enum ErrorType {
  NetworkError = 'NetworkError',
  AuthError = 'AuthError',
  ValidationError = 'ValidationError',
  ServerError = 'ServerError',
  NotFoundError = 'NotFoundError',
  UnknownError = 'UnknownError',
}

export interface ErrorDetail {
  type?: string;
  loc?: string[];
  msg?: string;
  input?: unknown;
  ctx?: Record<string, unknown>;
}

export interface AppError {
  type: ErrorType;
  message?: string;
  details?: ErrorDetail[];
  status?: number;
  originalError?: unknown;
}

interface error {
  code: string;
  message: string;
  details: string;
  path: string;
}
export interface ApiErrorResponseModel {
  status: string;
  statusCode: number;
  error?: error;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export interface ApiSuccessResponseModel<T = unknown> {
  status: string;
  statusCode: number;
  data: T;
  requestId: string;
}
