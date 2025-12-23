import _ from 'lodash';
import { ApiErrorResponseModel, AppError, ErrorType } from '../api/types';
import { TranslateFunction } from '@/lib/i18n/types';
import { Alert } from 'react-native';
import { translate } from '@/lib';

/**
 * Parse an API or network error into an AppError
 */
export function parseError(
  error: ApiErrorResponseModel | Error,
  translate: TranslateFunction,
): AppError {
  // Network error (no response)
  if (error instanceof Error && error.message === 'Network Error') {
    return {
      type: ErrorType.NetworkError,
      message: translate('errors.networkError.message'),
      originalError: error,
    };
  }

  // Server responded with an error
  if (_.get(error, 'statusCode') && _.get(error, 'code')) {
    console.error('error QQQ', error);
    const status = _.get(error, 'statusCode');

    // Authentication errors
    if (status === 401 || status === 403) {
      const message = translate('errors.auth');

      return {
        type: ErrorType.AuthError,
        message: message,
        status,
        originalError: error,
      };
    }

    // Validation errors from FastAPI
    if (status === 422) {
      return {
        type: ErrorType.ValidationError,
        message: translate('errors.server'),
        status,
        originalError: error,
      };
    }

    // Server error
    if (status && status >= 500) {
      const message = translate('errors.server');

      return {
        type: ErrorType.ServerError,
        message,
        status,
        originalError: error,
      };
    }

    // Not found
    if (status === 404) {
      const message = translate('errors.server');

      return {
        type: ErrorType.NotFoundError,
        message,
        status,
        originalError: error,
      };
    }

    // Other errors
    const message = translate('errors.unknown');

    return {
      type: ErrorType.UnknownError,
      message,
      status,
      originalError: error,
    };
  }

  // Non-axios errors
  const errorMessage = error instanceof Error ? error.message : undefined;

  return {
    type: ErrorType.UnknownError,
    message: errorMessage || translate('errors.unknown'),
    originalError: error,
  };
}

/**
 * Localize an error message based on the error type and details
 */
export function localizeError(
  error: AppError,
  translate: TranslateFunction,
): string {
  // Handle validation errors from FastAPI
  if (
    error.type === ErrorType.ValidationError &&
    error.details &&
    error.details.length > 0
  ) {
    // Get the first error detail
    const detail = error.details[0];

    // Format field name for display
    const field =
      detail.loc && detail.loc.length > 1
        ? detail.loc[detail.loc.length - 1].toString()
        : 'field';

    return translate('errors.validation', { field, message: detail.msg });
  }

  // Screen: log(evenet) -> Analytics: log(event){datetime:xxx,xxxxx}  firebase.logEvent() ->lib/firebase: logEvent()

  // Handle other error types
  switch (error.type) {
    case ErrorType.NetworkError:
      return translate('errors.network');
    case ErrorType.AuthError:
      return translate('errors.auth');
    case ErrorType.ServerError:
      return translate('errors.server');
    case ErrorType.NotFoundError:
      return translate('errors.notFound');
    default:
      return error.message || translate('errors.unknown');
  }
}

export const showForceLogoutPrompt = () => {
  Alert.alert(
    translate('errors.forceLogout.title'),
    translate('errors.forceLogout.message'),
  );
};
