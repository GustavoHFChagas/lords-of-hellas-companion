let activeSentinel: WakeLockSentinel | null = null;

export function isWakeLockSupported(): boolean {
  return typeof navigator !== 'undefined' && 'wakeLock' in navigator;
}

export async function toggleScreenWakeLock(enable: boolean): Promise<boolean> {
  if (!isWakeLockSupported()) return false;

  try {
    if (enable) {
      activeSentinel = await navigator.wakeLock.request('screen');
      activeSentinel.addEventListener('release', () => {
        activeSentinel = null;
      });
      return true;
    }

    if (activeSentinel) {
      await activeSentinel.release();
      activeSentinel = null;
    }
    return false;
  } catch {
    activeSentinel = null;
    return false;
  }
}
