type BeforeLogoutCallback = () => void | Promise<void>;

const beforeLogoutListeners = new Set<BeforeLogoutCallback>();

export function registerBeforeLogout(callback: BeforeLogoutCallback): void {
  beforeLogoutListeners.add(callback);
}

export function unregisterBeforeLogout(callback: BeforeLogoutCallback): void {
  beforeLogoutListeners.delete(callback);
}

export async function emitBeforeLogout(): Promise<void> {
  for (const listener of Array.from(beforeLogoutListeners)) {
    try {
      await listener();
    } catch (error) {
      // Swallow errors to ensure logout flow continues
      // eslint-disable-next-line no-console
      console.error('beforeLogout listener error:', error);
    }
  }
}
