import type { ReactNode } from 'react';

/** Root providers (context, theme, i18n when added). */
export function AppProviders({ children }: { children: ReactNode }) {
  return children;
}
