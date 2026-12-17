import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { SessionEndReason, SessionUser } from '@/lib/auth/session';

/**
 * Who is signed in, as the UI sees it. The access token is deliberately not here (it stays in
 * src/lib/auth/session.ts memory, out of Redux DevTools and serialized state).
 *
 * - idle: nothing checked yet (public pages never check)
 * - restoring: asking the backend whether the refresh cookie is still a session
 * - authenticated / anonymous: known
 * - unavailable: the backend couldn't be reached; the session may still be valid
 */
export type AuthStatus = 'idle' | 'restoring' | 'authenticated' | 'anonymous' | 'unavailable';

export interface AuthState {
  status: AuthStatus;
  user: SessionUser | null;
  /** Why the last session ended (shown once on the sign-in page). */
  endReason: SessionEndReason | null;
  /** Message of the last "unavailable" error. */
  unavailableMessage: string | null;
}

const initialState: AuthState = {
  status: 'idle',
  user: null,
  endReason: null,
  unavailableMessage: null,
};

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    restoring(state) {
      state.status = 'restoring';
    },
    authenticated(state, action: PayloadAction<SessionUser>) {
      state.status = 'authenticated';
      state.user = action.payload;
      state.endReason = null;
      state.unavailableMessage = null;
    },
    userUpdated(state, action: PayloadAction<SessionUser>) {
      if (state.status === 'authenticated') state.user = action.payload;
    },
    anonymous(state, action: PayloadAction<SessionEndReason | undefined>) {
      state.status = 'anonymous';
      state.user = null;
      state.endReason = action.payload ?? null;
      state.unavailableMessage = null;
    },
    unavailable(state, action: PayloadAction<string>) {
      state.status = 'unavailable';
      state.unavailableMessage = action.payload;
    },
    endReasonSeen(state) {
      state.endReason = null;
    },
  },
});

export const authActions = authSlice.actions;
