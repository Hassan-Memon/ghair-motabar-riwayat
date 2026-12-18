import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';

import { invokeShell, isDesktopShell } from '@/lib/tauri.web';

import type { DesktopUpdate } from './update';

interface UpdateInfo {
  version: string;
  notes: string | null;
}

/** Wait after launch before asking the feed, so the first screen is never slowed by it. */
const CHECK_DELAY_MS = 5000;

async function checkUpdate(): Promise<UpdateInfo | null> {
  await new Promise((resolve) => setTimeout(resolve, CHECK_DELAY_MS));
  // Offline, or the feed is unreachable: say nothing; the next launch asks again.
  return invokeShell<UpdateInfo | null>('check_update').catch(() => null);
}

/**
 * A newer signed desktop version, asked once per launch inside the desktop shell (never in a
 * browser). Installing downloads it, checks its signature, installs it and restarts the app.
 */
export function useDesktopUpdate(): DesktopUpdate {
  const shell = isDesktopShell();
  const { data } = useQuery({
    queryKey: ['desktop-update'],
    queryFn: checkUpdate,
    enabled: shell,
    staleTime: Infinity,
    gcTime: Infinity,
    retry: false,
  });
  const [state, setState] = useState<DesktopUpdate['state']>('idle');
  const [dismissed, setDismissed] = useState(false);

  return {
    version: shell && data && !dismissed ? data.version : null,
    state,
    install: () => {
      setState('installing');
      // On success the app restarts and this page is gone.
      invokeShell('install_update').catch(() => setState('failed'));
    },
    dismiss: () => setDismissed(true),
  };
}
