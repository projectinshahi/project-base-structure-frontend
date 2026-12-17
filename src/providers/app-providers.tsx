'use client';

import { ThemeProvider } from 'next-themes';
import { type ReactNode, useState } from 'react';
import { Provider as StoreProvider } from 'react-redux';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { themeConfig } from '@/config/theme';
import { makeStore } from '@/store/store';
import { SessionProvider } from './session-provider';

/** Client-side providers for the whole app: state, session, theme, tooltips and toasts. */
export function AppProviders({ children }: { children: ReactNode }) {
  const [store] = useState(makeStore);
  return (
    <StoreProvider store={store}>
      <SessionProvider>
        <ThemeProvider
          attribute="class"
          defaultTheme={themeConfig.defaultTheme}
          enableSystem={themeConfig.enableSystem}
          storageKey={themeConfig.storageKey}
          disableTransitionOnChange={themeConfig.disableTransitionOnChange}
        >
          <TooltipProvider delayDuration={250}>
            {children}
            <Toaster />
          </TooltipProvider>
        </ThemeProvider>
      </SessionProvider>
    </StoreProvider>
  );
}
