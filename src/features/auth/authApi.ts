import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

/** The user fields the app uses (DummyJSON sends more, which we ignore). */
export type User = {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  image: string;
};

/** What the login form sends to the server. */
export type LoginRequest = {
  username: string;
  password: string;
};

/** What DummyJSON sends back after a successful login: the user plus tokens. */
export type LoginResponse = User & {
  accessToken: string;
  refreshToken: string;
};

/** What the register form sends to the server. */
export type NewUser = {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  password: string;
};

/** Ask for a 7-day token (DummyJSON's default is 60 minutes), so the user stays logged in. */
export const TOKEN_LIFETIME_MINUTES = 60 * 24 * 7;

/**
 * All calls to the DummyJSON auth server (https://dummyjson.com).
 *
 * RTK Query creates the fetch logic, loading/error flags and a hook for each
 * endpoint. Screens use those hooks and never call `fetch` themselves.
 */
export const authApi = createApi({
  // The key this API's cache uses in the Redux store.
  reducerPath: 'authApi',
  baseQuery: fetchBaseQuery({ baseUrl: 'https://dummyjson.com' }),
  endpoints: builder => ({
    // A "mutation" is a request that does something (log in, save, delete).
    // It only runs when you call it, e.g. when the user presses "Log in".
    login: builder.mutation<LoginResponse, LoginRequest>({
      query: credentials => ({
        url: '/auth/login',
        method: 'POST',
        body: { ...credentials, expiresInMins: TOKEN_LIFETIME_MINUTES },
      }),
    }),
    // Gets the logged-in user from a token. Used on app start to restore the session.
    // The token is passed in directly because it isn't in Redux yet at that point.
    getMe: builder.query<User, string>({
      query: token => ({
        url: '/auth/me',
        headers: { Authorization: `Bearer ${token}` },
      }),
    }),
    // DummyJSON only pretends to add the user: it replies with the new user
    // but doesn't save it, so that user can't log in afterwards.
    addUser: builder.mutation<User, NewUser>({
      query: newUser => ({
        url: '/users/add',
        method: 'POST',
        body: newUser,
      }),
    }),
  }),
});

export const { useLoginMutation, useAddUserMutation } = authApi;
