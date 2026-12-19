'use client';

import { type ReactNode, useLayoutEffect } from 'react';
import { connectSessionChannel, onSessionEvent } from '@/lib/auth/session';
import { api } from '@/store/api';
import { authActions } from '@/store/auth-slice';
import { useAppDispatch, useAppStore } from '@/store/hooks';

/**
 * Mirrors the session (src/lib/auth/session.ts) into Redux and connects the cross-tab channel.
 * When a session ends, every cached API response is dropped so no private data outlives it.
 * The session itself is restored lazily by the route guards, so public pages make no auth calls.
 */
export function SessionProvider({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();
  const store = useAppStore();

  // A layout effect runs before any child's useEffect, so the guards' first restore is heard.
  useLayoutEffect(() => {
    const disconnect = connectSessionChannel();
    const unsubscribe = onSessionEvent((event) => {
      switch (event.type) {
        case 'restoring':
          dispatch(authActions.restoring());
          break;
        case 'authenticated': {
          const previous = store.getState().auth.user;
          dispatch(authActions.authenticated(event.user));
          // Someone else signed in from another tab: never show them the previous user's data.
          if (previous && previous.id !== event.user.id) dispatch(api.util.resetApiState());
          break;
        }
        case 'user-updated':
          dispatch(authActions.userUpdated(event.user));
          break;
        case 'unavailable':
          dispatch(authActions.unavailable(event.error.message));
          break;
        case 'anonymous':
          dispatch(authActions.anonymous(event.reason));
          dispatch(api.util.resetApiState());
          break;
      }
    });
    return () => {
      unsubscribe();
      disconnect();
    };
  }, [dispatch, store]);

  return children;
}
