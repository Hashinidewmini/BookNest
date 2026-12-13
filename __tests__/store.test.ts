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

test('searchBooks calls Open Library search and returns clean Book objects', async () => {
  const response = {
    numFound: 2,
    docs: [
      {
        key: '/works/OL893415W',
        title: 'Dune',
        author_name: ['Frank Herbert'],
        cover_i: 11481354,
        first_publish_year: 1965,
      },
      { key: '/works/OL1W', title: 'Mystery book' },
    ],
  };
  fetchMock.mockResolvedValueOnce(jsonResponse(response));
  const store = newStore();

  const result = await store.dispatch(
    booksApi.endpoints.searchBooks.initiate({ query: 'dune' }),
  );

  const url = new URL(lastRequest().url);
  expect(url.origin + url.pathname).toBe('https://openlibrary.org/search.json');
  expect(url.searchParams.get('q')).toBe('dune');
  expect(url.searchParams.get('limit')).toBe('20');
  expect(url.searchParams.get('lang')).toBe('en');
  expect(url.searchParams.get('fields')).toBe(
    'key,title,author_name,cover_i,first_publish_year,editions,editions.title',
  );
  // No sort given, so Open Library uses its normal relevance order.
  expect(url.searchParams.has('sort')).toBe(false);
  expect(result.data).toEqual([
    {
      id: 'OL893415W',
      title: 'Dune',
      authors: ['Frank Herbert'],
      coverId: 11481354,
      firstPublishYear: 1965,
    },
    {
      id: 'OL1W',
      title: 'Mystery book',
      authors: [],
      coverId: null,
      firstPublishYear: null,
    },
  ]);
});

test('searchBooks sends the sort order when one is given', async () => {
  fetchMock.mockResolvedValueOnce(jsonResponse({ numFound: 0, docs: [] }));
  const store = newStore();

  await store.dispatch(
    booksApi.endpoints.searchBooks.initiate({
      query: 'subject:classics',
      sort: 'readinglog',
    }),
  );

  const url = new URL(lastRequest().url);
  expect(url.searchParams.get('q')).toBe('subject:classics');
  expect(url.searchParams.get('sort')).toBe('readinglog');
});

test('getWork fetches one work by ID and returns clean BookDetails', async () => {
  fetchMock.mockResolvedValueOnce(
    jsonResponse({
      title: 'The Lord of the Rings',
      description: { type: '/type/text', value: 'An epic.' },
      covers: [14625765],
      subjects: ['Fantasy'],
    }),
  );
  const store = newStore();

  const result = await store.dispatch(
    booksApi.endpoints.getWork.initiate('OL27448W'),
  );

  expect(lastRequest().url).toBe(
    'https://openlibrary.org/works/OL27448W.json',
  );
  expect(result.data).toEqual({
    id: 'OL27448W',
    title: 'The Lord of the Rings',
    description: 'An epic.',
    coverId: 14625765,
    subjects: ['Fantasy'],
    firstPublishDate: null,
    authorIds: [],
  });
});

test('getAuthor fetches an author by ID and returns just the name', async () => {
  fetchMock.mockResolvedValueOnce(
    jsonResponse({ name: ' J.R.R. Tolkien ', birth_date: '3 January 1892' }),
  );
  const store = newStore();

  const result = await store.dispatch(
    booksApi.endpoints.getAuthor.initiate('OL26320A'),
  );

  expect(lastRequest().url).toBe(
    'https://openlibrary.org/authors/OL26320A.json',
  );
  expect(result.data).toBe('J.R.R. Tolkien');
});

test('the store has an empty favourites list to start with', () => {
  expect(newStore().getState().favourites).toEqual({ items: {} });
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
