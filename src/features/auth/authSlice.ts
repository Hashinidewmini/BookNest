import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from '@reduxjs/toolkit';

import { clearToken, getToken, saveToken } from '../../services/secureStorage';
import { authApi, type LoginResponse, type User } from './authApi';

/**
 * Who is logged in. This lives only in memory: when the app closes it's gone,
 * and `restoreSession` rebuilds it from the token saved in Keychain.
 */
type AuthState = {
  user: User | null;
  token: string | null;
  /** 'restoring' while the app checks Keychain on start; then 'ready'. */
  status: 'restoring' | 'ready';
};

const initialState: AuthState = {
  user: null,
  token: null,
  status: 'restoring',
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    sessionStarted(
      state,
      action: PayloadAction<{ user: User; token: string }>,
    ) {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.status = 'ready';
    },
    sessionEnded(state) {
      state.user = null;
      state.token = null;
      state.status = 'ready';
    },
  },
  extraReducers: builder => {
    // Whatever happens while restoring, the app must stop showing the
    // loading screen afterwards (logged in or not).
    builder.addCase(restoreSession.fulfilled, state => {
      state.status = 'ready';
    });
    builder.addCase(restoreSession.rejected, state => {
      state.status = 'ready';
    });
  },
});

export const { sessionStarted, sessionEnded } = authSlice.actions;
export const authReducer = authSlice.reducer;

// ----- Thunks -----
// A thunk is a function you `dispatch` that can do async work (like Keychain)
// before it updates the state. This keeps Keychain code out of the screens.

/** After a successful login: save the token securely, then mark the user as logged in. */
export const startSession = createAsyncThunk(
  'auth/startSession',
  async (response: LoginResponse, { dispatch }) => {
    // Keep only the fields the app uses (DummyJSON sends many more).
    const { id, username, email, firstName, lastName, image } = response;
    const user: User = { id, username, email, firstName, lastName, image };
    await saveToken(response.accessToken);
    dispatch(sessionStarted({ user, token: response.accessToken }));
  },
);

/** On app start: if Keychain has a token, ask DummyJSON who it belongs to. */
export const restoreSession = createAsyncThunk(
  'auth/restoreSession',
  async (_: void, { dispatch }) => {
    const token = await getToken();
    if (!token) {
      return;
    }
    // `subscribe: false` = fetch once, don't keep this result in the cache.
    const result = await dispatch(
      authApi.endpoints.getMe.initiate(token, { subscribe: false }),
    );
    if (result.data) {
      dispatch(sessionStarted({ user: result.data, token }));
      return;
    }
    // The server answered "no" (e.g. 401: the token expired), so the token is
    // useless: delete it. If the phone was just offline, keep it and try
    // again next time the app opens.
    if (result.error && 'status' in result.error) {
      if (typeof result.error.status === 'number') {
        await clearToken();
      }
    }
  },
);

/** Log out: delete the token from Keychain and clear everything in Redux. */
export const logout = createAsyncThunk(
  'auth/logout',
  async (_: void, { dispatch }) => {
    try {
      await clearToken();
    } finally {
      // Even if Keychain fails, the user must still end up logged out.
      dispatch(sessionEnded());
      dispatch(authApi.util.resetApiState());
    }
  },
);

// ----- Selectors -----
// Small functions that read one thing from the state. Screens use them with
// `useAppSelector(selectUser)`. The state type is written out here (not
// imported from the store) to avoid a loop: the store imports this file.

type StateWithAuth = { auth: AuthState };

export const selectUser = (state: StateWithAuth) => state.auth.user;
export const selectIsLoggedIn = (state: StateWithAuth) =>
  state.auth.user !== null;
export const selectAuthStatus = (state: StateWithAuth) => state.auth.status;
