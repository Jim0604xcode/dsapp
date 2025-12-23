import AsyncStorage from '@react-native-async-storage/async-storage';
// TODO: Remove this file DEBUG_MODE after MVP finish 90%

// Debug mode flag - set to true to enable storing JWT in local storage
export const DEBUG_MODE = true;
const JWT_STORAGE_KEY = 'debug_jwt_token';

// Format error messages for consistent error handling
export function debug_formatDebugErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return String(error);
}

// Store JWT token in local storage (only in debug mode)
export async function debug_storeJwtToken(token: string): Promise<void> {
  if (DEBUG_MODE) {
    try {
      await AsyncStorage.setItem(JWT_STORAGE_KEY, token);
    } catch (error) {
      console.error(
        'Failed to store JWT token:',
        debug_formatDebugErrorMessage(error),
      );
    }
  }
}

// Retrieve JWT token from local storage
export async function debug_getStoredJwtToken(): Promise<string | null> {
  if (!DEBUG_MODE) return null;

  try {
    return await AsyncStorage.getItem(JWT_STORAGE_KEY);
  } catch (error) {
    console.error(
      'Failed to get JWT token:',
      debug_formatDebugErrorMessage(error),
    );
    return null;
  }
}

// Clear stored JWT token
export async function debug_clearStoredJwtToken(): Promise<void> {
  if (!DEBUG_MODE) return;

  try {
    await AsyncStorage.removeItem(JWT_STORAGE_KEY);
  } catch (error) {
    console.error(
      'Failed to clear JWT token:',
      debug_formatDebugErrorMessage(error),
    );
  }
}

// Check if auto-login is possible
export async function debug_canAutoLogin(): Promise<boolean> {
  if (!DEBUG_MODE) return false;

  const token = await debug_getStoredJwtToken();
  return !!token; // Return true if token exists
}
