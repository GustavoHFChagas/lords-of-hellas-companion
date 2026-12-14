export interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export interface PwaRuntimeStatus {
  readonly isStandalone: boolean;
  readonly isIosSafari: boolean;
  readonly isOnline: boolean;
  readonly canInstallPrompt: boolean;
}

let deferredPrompt: BeforeInstallPromptEvent | null = null;

function detectStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  const mediaStandalone = window.matchMedia?.('(display-mode: standalone)').matches ?? false;
  const navStandalone =
    'standalone' in window.navigator &&
    Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone);
  return mediaStandalone || navStandalone;
}

function detectIosSafari(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent;
  const isIos = /iPad|iPhone|iPod/.test(ua);
  const isWebkit = /WebKit/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua);
  return isIos && isWebkit;
}

export function getPwaRuntimeStatus(): PwaRuntimeStatus {
  return {
    isStandalone: detectStandalone(),
    isIosSafari: detectIosSafari(),
    isOnline: typeof navigator === 'undefined' ? true : navigator.onLine,
    canInstallPrompt: deferredPrompt !== null,
  };
}

export function subscribePwaRuntime(onChange: (status: PwaRuntimeStatus) => void): () => void {
  if (typeof window === 'undefined') return () => {};

  const emit = () => onChange(getPwaRuntimeStatus());

  const handleBeforeInstallPrompt = (event: Event) => {
    event.preventDefault();
    deferredPrompt = event as BeforeInstallPromptEvent;
    emit();
  };

  const handleAppInstalled = () => {
    deferredPrompt = null;
    emit();
  };

  window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  window.addEventListener('appinstalled', handleAppInstalled);
  window.addEventListener('online', emit);
  window.addEventListener('offline', emit);

  emit();

  return () => {
    window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.removeEventListener('appinstalled', handleAppInstalled);
    window.removeEventListener('online', emit);
    window.removeEventListener('offline', emit);
  };
}

export async function triggerPwaInstallPrompt(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
  if (!deferredPrompt) return 'unavailable';
  const promptEvent = deferredPrompt;
  deferredPrompt = null;
  await promptEvent.prompt();
  const choice = await promptEvent.userChoice;
  return choice.outcome;
}
