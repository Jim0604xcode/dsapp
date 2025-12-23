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
