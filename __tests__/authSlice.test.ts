import { makeStore } from '../src/app/store';
import { authApi, type LoginResponse } from '../src/features/auth/authApi';
import {
  logout,
  restoreSession,
  selectAuthStatus,
  selectUser,
  startSession,
} from '../src/features/auth/authSlice';
import { clearToken, getToken, saveToken } from '../src/services/secureStorage';

const emily = {
  id: 1,
  username: 'emilys',
  email: 'emily.johnson@x.dummyjson.com',
  firstName: 'Emily',
  lastName: 'Johnson',
  image: 'https://dummyjson.com/icon/emilys/128',
};

/** Makes a fake server reply that `fetch` would normally return. */
function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

const fetchMock = jest.fn();
const realFetch = globalThis.fetch;
let stores: ReturnType<typeof makeStore>[] = [];

function newStore() {
  const store = makeStore();
  stores.push(store);
  return store;
}

beforeEach(async () => {
  fetchMock.mockReset();
  globalThis.fetch = fetchMock;
  // Start every test with an empty Keychain.
  await clearToken();
});

// Clear RTK Query's timers so none fire after the tests end (see store.test.ts).
afterEach(async () => {
  for (const store of stores) {
    store.dispatch(authApi.util.resetApiState());
  }
  stores = [];
  await new Promise<void>(resolve => setTimeout(resolve, 20));
});

afterAll(() => {
  globalThis.fetch = realFetch;
});

test('starts in the "restoring" state with no user', () => {
  const state = newStore().getState();
  expect(selectAuthStatus(state)).toBe('restoring');
  expect(selectUser(state)).toBeNull();
});

test('restoreSession with no saved token: logged out, no request sent', async () => {
  const store = newStore();
  await store.dispatch(restoreSession());

  expect(selectAuthStatus(store.getState())).toBe('ready');
  expect(selectUser(store.getState())).toBeNull();
  expect(fetchMock).not.toHaveBeenCalled();
});

test('restoreSession with a good token: asks /auth/me and restores the user', async () => {
  await saveToken('good-token');
  fetchMock.mockResolvedValueOnce(jsonResponse(emily));
  const store = newStore();

  await store.dispatch(restoreSession());

  const request = fetchMock.mock.calls[0]?.[0] as Request;
  expect(request.url).toBe('https://dummyjson.com/auth/me');
  expect(request.headers.get('Authorization')).toBe('Bearer good-token');
  expect(selectUser(store.getState())).toEqual(emily);
  expect(store.getState().auth.token).toBe('good-token');
  expect(selectAuthStatus(store.getState())).toBe('ready');
});

test('restoreSession with an expired token: deletes it and stays logged out', async () => {
  await saveToken('old-token');
  fetchMock.mockResolvedValueOnce(
    jsonResponse({ message: 'Token Expired!' }, 401),
  );
  const store = newStore();

  await store.dispatch(restoreSession());

  expect(selectUser(store.getState())).toBeNull();
  expect(selectAuthStatus(store.getState())).toBe('ready');
  expect(await getToken()).toBeNull();
});

test('restoreSession while offline: keeps the token to try again later', async () => {
  await saveToken('good-token');
  fetchMock.mockRejectedValueOnce(new TypeError('Network request failed'));
  const store = newStore();

  await store.dispatch(restoreSession());

  expect(selectUser(store.getState())).toBeNull();
  expect(selectAuthStatus(store.getState())).toBe('ready');
  expect(await getToken()).toBe('good-token');
});

test('startSession saves the token and keeps only the user fields we use', async () => {
  const response: LoginResponse & { gender: string } = {
    ...emily,
    gender: 'female',
    accessToken: 'new-token',
    refreshToken: 'refresh',
  };
  const store = newStore();

  await store.dispatch(startSession(response));

  expect(await getToken()).toBe('new-token');
  expect(selectUser(store.getState())).toEqual(emily);
});

test('logout clears Keychain and Redux', async () => {
  const store = newStore();
  await store.dispatch(
    startSession({ ...emily, accessToken: 'tok', refreshToken: 'r' }),
  );

  await store.dispatch(logout());

  expect(await getToken()).toBeNull();
  expect(selectUser(store.getState())).toBeNull();
  expect(store.getState().auth.token).toBeNull();
});
