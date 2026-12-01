import { makeStore } from '../src/app/store';
import { authApi } from '../src/features/auth/authApi';
import { booksApi } from '../src/features/books/booksApi';

/** Makes a fake server reply that `fetch` would normally return. */
function jsonResponse(body: unknown) {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}

const fetchMock = jest.fn();
const realFetch = globalThis.fetch;

// Every store a test creates, so it can be cleaned up afterwards.
let stores: ReturnType<typeof makeStore>[] = [];
function newStore() {
  const store = makeStore();
  stores.push(store);
  return store;
}

beforeEach(() => {
  fetchMock.mockReset();
  globalThis.fetch = fetchMock;
});

// RTK Query keeps timers running (e.g. "delete this cached result in 60s").
// Resetting the APIs clears those timers, so none fire after the tests end.
afterEach(async () => {
  for (const store of stores) {
    store.dispatch(authApi.util.resetApiState());
    store.dispatch(booksApi.util.resetApiState());
  }
  stores = [];
  // The store groups updates into the next animation frame, which Jest fakes
  // with a short timer. Wait for it so it doesn't run after the test file ends.
  await new Promise<void>(resolve => setTimeout(resolve, 20));
});

afterAll(() => {
  globalThis.fetch = realFetch;
});

/** RTK Query calls fetch with a Request object. This returns the last one. */
function lastRequest(): Request {
  const call = fetchMock.mock.calls.at(-1);
  return call?.[0] as Request;
}

test('the store holds the auth slice and the cache of both APIs', () => {
  const state = newStore().getState();
  expect(state).toHaveProperty('auth');
  expect(state).toHaveProperty('authApi');
  expect(state).toHaveProperty('booksApi');
});

test('searchBooks calls Open Library search and returns the books', async () => {
  const response = {
    numFound: 1,
    docs: [{ key: '/works/OL893415W', title: 'Dune' }],
  };
  fetchMock.mockResolvedValueOnce(jsonResponse(response));
  const store = newStore();

  const result = await store.dispatch(
    booksApi.endpoints.searchBooks.initiate('dune'),
  );

  const url = new URL(lastRequest().url);
  expect(url.origin + url.pathname).toBe('https://openlibrary.org/search.json');
  expect(url.searchParams.get('q')).toBe('dune');
  expect(url.searchParams.get('limit')).toBe('20');
  expect(result.data).toEqual(response);
});

test('login sends the username, password and a 7-day expiry to DummyJSON', async () => {
  fetchMock.mockResolvedValueOnce(
    jsonResponse({ id: 1, username: 'emilys', accessToken: 'abc' }),
  );
  const store = newStore();

  const result = await store.dispatch(
    authApi.endpoints.login.initiate({
      username: 'emilys',
      password: 'emilyspass',
    }),
  );

  const request = lastRequest();
  expect(request.url).toBe('https://dummyjson.com/auth/login');
  expect(request.method).toBe('POST');
  expect(await request.json()).toEqual({
    username: 'emilys',
    password: 'emilyspass',
    expiresInMins: 10080,
  });
  expect(result.data?.accessToken).toBe('abc');
});

test('addUser posts the new user to /users/add', async () => {
  fetchMock.mockResolvedValueOnce(jsonResponse({ id: 209, username: 'ada' }));
  const store = newStore();
  const newUser = {
    firstName: 'Ada',
    lastName: 'Lovelace',
    username: 'ada',
    email: 'ada@example.com',
    password: 'secret1',
  };

  const result = await store.dispatch(
    authApi.endpoints.addUser.initiate(newUser),
  );

  const request = lastRequest();
  expect(request.url).toBe('https://dummyjson.com/users/add');
  expect(request.method).toBe('POST');
  expect(await request.json()).toEqual(newUser);
  expect(result.data?.id).toBe(209);
});
