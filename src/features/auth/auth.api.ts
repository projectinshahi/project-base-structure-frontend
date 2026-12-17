import { type AxiosQueryArgs, unwrapData } from '@/lib/api/base-query';
import type { ApiError } from '@/lib/api/errors';
import type { ApiSuccess, Schema } from '@/lib/api/types';
import { endSession, type SessionUser, startSession } from '@/lib/auth/session';
import { api } from '@/store/api';

type AuthToken = Schema<'AuthToken'>;
type Message = Schema<'Message'>;
type BaseQuery = (
  args: AxiosQueryArgs,
) => Promise<{ data: unknown; error?: undefined } | { error: ApiError; data?: undefined }>;

/**
 * Calls an endpoint that returns a new session and hands the token to the session module, so
 * only the user (never the access token) reaches the RTK Query cache and Redux.
 */
async function sessionRequest(
  baseQuery: BaseQuery,
  args: AxiosQueryArgs,
  broadcast: boolean,
): Promise<{ data: SessionUser } | { error: ApiError }> {
  const result = await baseQuery(args);
  if (result.error) return { error: result.error };
  const token = (result.data as ApiSuccess<AuthToken>).data;
  startSession(token, { broadcast });
  return { data: token.user };
}

/** Authentication endpoints (POST /auth/*). Session refresh and sign-out live in lib/auth/session. */
export const authApi = api.injectEndpoints({
  endpoints: (build) => ({
    login: build.mutation<SessionUser, { email: string; password: string }>({
      queryFn: (data, _api, _extra, baseQuery) =>
        sessionRequest(baseQuery as BaseQuery, { url: '/auth/login', method: 'POST', data }, true),
    }),
    register: build.mutation<Message, { name: string; email: string; password: string }>({
      query: (data) => ({ url: '/auth/register', method: 'POST', data }),
      transformResponse: unwrapData<Message>,
    }),
    forgotPassword: build.mutation<Message, { email: string }>({
      query: (data) => ({ url: '/auth/forgot-password', method: 'POST', data }),
      transformResponse: unwrapData<Message>,
    }),
    resetPassword: build.mutation<void, { token: string; password: string }>({
      query: (data) => ({ url: '/auth/reset-password', method: 'POST', data }),
    }),
    verifyEmail: build.mutation<void, { token: string }>({
      query: (data) => ({ url: '/auth/verify-email', method: 'POST', data }),
    }),
    resendVerification: build.mutation<Message, { email: string }>({
      query: (data) => ({ url: '/auth/resend-verification', method: 'POST', data }),
      transformResponse: unwrapData<Message>,
    }),
    /** Revokes every session; the backend starts a new one for this browser. */
    changePassword: build.mutation<SessionUser, { currentPassword: string; newPassword: string }>({
      queryFn: (data, _api, _extra, baseQuery) =>
        sessionRequest(
          baseQuery as BaseQuery,
          { url: '/auth/change-password', method: 'POST', data },
          false,
        ),
    }),
    /** Signs out every device, this one included. */
    logoutAll: build.mutation<void, void>({
      query: () => ({ url: '/auth/logout-all', method: 'POST', data: {} }),
      async onQueryStarted(_arg, { queryFulfilled }) {
        const ok = await queryFulfilled.then(
          () => true,
          () => false,
        );
        if (ok) endSession('signed-out');
      },
    }),
  }),
});

export const {
  useLoginMutation,
  useRegisterMutation,
  useForgotPasswordMutation,
  useResetPasswordMutation,
  useVerifyEmailMutation,
  useResendVerificationMutation,
  useChangePasswordMutation,
  useLogoutAllMutation,
} = authApi;
