import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { Provider } from 'react-redux';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { SessionProvider } from '@/providers/session-provider';
import type { RootState } from '@/store/store';
import { makeStore } from '@/store/store';

/** Renders with the real store, session bridge, tooltips and toasts (no theme provider). */
export function renderWithApp(ui: ReactElement, preloadedState?: Partial<RootState>) {
  const store = makeStore(preloadedState);
  const result = render(
    <Provider store={store}>
      <SessionProvider>
        <TooltipProvider>
          {ui}
          <Toaster />
        </TooltipProvider>
      </SessionProvider>
    </Provider>,
  );
  return { store, ...result };
}
