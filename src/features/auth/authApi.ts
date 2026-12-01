import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

/** What the login form sends to the server. */
export type LoginRequest = {
  username: string;
  password: string;
};

/** What DummyJSON sends back after a successful login. */
export type LoginResponse = {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  image: string;
  accessToken: string;
  refreshToken: string;
};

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
        body: credentials,
      }),
    }),
  }),
});

export const { useLoginMutation } = authApi;
