import { useCallback } from 'react';
import { Alert, AlertButton } from 'react-native';
import { translate } from '@/lib';
import { AppError, ErrorType } from '../api/types';
import { localizeError, parseError } from '../utils/errorUtils';
export type ErrorInput = AppError | Error;

export function useShowErrorAlert(): (
  error: ErrorInput,
  options?: {
    ok?: () => void;
    retry?: () => void;
  },
) => void {
  return useCallback((errorOrException, options) => {
    // Parse the error if it's not already an AppError
    const error =
      errorOrException instanceof Object && 'type' in errorOrException
        ? errorOrException
        : parseError(errorOrException, translate);

    const title = ((): string => {
      switch (error.type) {
        case ErrorType.NetworkError:
          return translate('errors.networkError.title');
        case ErrorType.AuthError:
          return translate('errors.authError.title');
        case ErrorType.ValidationError:
          return translate('errors.validationError.title');
        case ErrorType.ServerError:
          return translate('errors.serverError.title');
        default:
          return translate('errors.title');
      }
    })();

    const message = localizeError(error, translate);

    const buttons: AlertButton[] = [
      {
        text: translate('errors.alert.ok'),
        onPress: options?.ok,
      },
    ];

    if (options?.retry) {
      buttons.push({
        text: translate('errors.alert.retry'),
        onPress: options.retry,
      });
    }

    Alert.alert(title, message, buttons);
  }, []);
}

// Helper hook for API error handling
export function useApiErrorHandler() {
  const showError = useShowErrorAlert();

  return useCallback(
    (error: ErrorInput, retryFn?: () => void) => {
      showError(error, retryFn ? { retry: retryFn } : undefined);
    },
    [showError],
  );
}
