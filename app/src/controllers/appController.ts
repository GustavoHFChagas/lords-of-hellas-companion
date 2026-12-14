import { buildHubViewModel, type HubViewModel } from '../adapters/hubViewModel';
import { isWakeLockSupported, toggleScreenWakeLock } from '../diplomat/wakelock_out';
import {
  getPwaRuntimeStatus,
  subscribePwaRuntime,
  triggerPwaInstallPrompt,
  type PwaRuntimeStatus,
} from '../diplomat/pwa_out';

export type { PwaRuntimeStatus };

export function loadHubViewModel(): HubViewModel {
  return buildHubViewModel();
}

export function getWakeLockCapability(): boolean {
  return isWakeLockSupported();
}

export async function setWakeLockEnabled(enabled: boolean): Promise<boolean> {
  return toggleScreenWakeLock(enabled);
}

export function getInitialPwaStatus(): PwaRuntimeStatus {
  return getPwaRuntimeStatus();
}

export function watchPwaStatus(onChange: (status: PwaRuntimeStatus) => void): () => void {
  return subscribePwaRuntime(onChange);
}

export async function requestAppInstall(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
  return triggerPwaInstallPrompt();
}
