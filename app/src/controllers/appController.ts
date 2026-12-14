import { buildHubViewModel, type HubViewModel } from '../adapters/hubViewModel';
import { isWakeLockSupported, toggleScreenWakeLock } from '../diplomat/wakelock_out';

export function loadHubViewModel(): HubViewModel {
  return buildHubViewModel();
}

export function getWakeLockCapability(): boolean {
  return isWakeLockSupported();
}

export async function setWakeLockEnabled(enabled: boolean): Promise<boolean> {
  return toggleScreenWakeLock(enabled);
}
