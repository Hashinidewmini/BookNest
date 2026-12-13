import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import {
  render,
  screen,
  userEvent,
  waitFor,
} from '@testing-library/react-native';
import { Provider } from 'react-redux';

import { makeStore } from '../src/app/store';
import { booksApi } from '../src/features/books/booksApi';
import { RootNavigator } from '../src/navigation';

// These tests type, wait for the debounce and load screens, so give them
// more than Jest's default 5 s (this PC is slow on the first run).
jest.setTimeout(20000);

const emily = {
  id: 1,
  username: 'emilys',
  email: 'emily.johnson@x.dummyjson.com',
  firstName: 'Emily',
  lastName: 'Johnson',
  image: 'https://dummyjson.com/icon/emilys/128',
};

const classics = {
  numFound: 1,
  docs: [
    {
      key: '/works/OL66554W',
      title: 'Pride and Prejudice',
      author_name: ['Jane Austen'],
    },
  ],
};

const dune = {
  numFound: 1,
  docs: [
    { key: '/works/OL893415W', title: 'Dune', author_name: ['Frank Herbert'] },
  ],
};

function jsonResponse(body: unknown) {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}

const fetchMock = jest.fn();
const realFetch = globalThis.fetch;
let store: ReturnType<typeof makeStore>;

/** The URLs of every Open Library search the app has sent so far. */
function searchUrls(): URL[] {
  return fetchMock.mock.calls.map(call => new URL((call[0] as Request).url));
}

function lastSearch(): URL {
  const urls = searchUrls();
  const last = urls[urls.length - 1];
  if (!last) {
    throw new Error('No search was sent');
  }
  return last;
}

/** Real time passing (for checking that *no* extra request happens). */
function sleep(ms: number) {
  return new Promise<void>(resolve => setTimeout(resolve, ms));
}

beforeEach(() => {
  fetchMock.mockReset();
  // A tiny fake Open Library: the reply depends on the query.
  fetchMock.mockImplementation(async (request: Request) => {
    const q = new URL(request.url).searchParams.get('q') ?? '';
    if (q.includes('zzqxv')) {
      return jsonResponse({ numFound: 0, docs: [] });
    }
    return jsonResponse(q.includes('dune') ? dune : classics);
  });
  globalThis.fetch = fetchMock;
});

afterEach(async () => {
  store.dispatch(booksApi.util.resetApiState());
  await sleep(20);
});

afterAll(() => {
  globalThis.fetch = realFetch;
});

async function renderHome() {
  store = makeStore({ auth: { user: emily, token: 'tok', status: 'ready' } });
  await render(
    <Provider store={store}>
      <NavigationContainer>
        <RootNavigator isLoggedIn />
      </NavigationContainer>
    </Provider>,
  );
  // Wait for the default classics list (the first request).
  await screen.findByText('Pride and Prejudice');
}

test('typing a word sends one request after the pause, not one per letter', async () => {
  const user = userEvent.setup();
  await renderHome();
  expect(searchUrls()).toHaveLength(1);

  await user.type(screen.getByLabelText('Search books'), 'dune');

  expect(await screen.findByText('Dune')).toBeOnTheScreen();
  await sleep(500); // longer than the debounce: no late extra requests
  expect(searchUrls()).toHaveLength(2);
  expect(lastSearch().searchParams.get('q')).toBe('dune');
  expect(lastSearch().searchParams.has('sort')).toBe(false);
});

test('one letter shows "Keep typing" and sends no request', async () => {
  const user = userEvent.setup();
  await renderHome();

  await user.type(screen.getByLabelText('Search books'), 'd');

  expect(
    await screen.findByRole('header', { name: 'Keep typing' }),
  ).toBeOnTheScreen();
  await sleep(500);
  expect(searchUrls()).toHaveLength(1);
});

test('a subject chip searches that subject straight away', async () => {
  const user = userEvent.setup();
  await renderHome();

  await user.press(screen.getByRole('button', { name: 'Fantasy' }));

  expect(screen.getByRole('button', { name: 'Fantasy' })).toBeSelected();
  await waitFor(() =>
    expect(lastSearch().searchParams.get('q')).toBe('subject:fantasy'),
  );
  expect(lastSearch().searchParams.get('sort')).toBe('readinglog');

  // Tapping it again turns it off and goes back to the classics.
  await user.press(screen.getByRole('button', { name: 'Fantasy' }));
  expect(screen.getByRole('button', { name: 'Fantasy' })).not.toBeSelected();
});

test('text and a chip are combined into one query', async () => {
  const user = userEvent.setup();
  await renderHome();

  await user.press(screen.getByRole('button', { name: 'Fantasy' }));
  await user.type(screen.getByLabelText('Search books'), 'dragon');

  await waitFor(() =>
    expect(lastSearch().searchParams.get('q')).toBe('dragon subject:fantasy'),
  );
});

test('no results shows a clear message, and Clear filters resets everything', async () => {
  const user = userEvent.setup();
  await renderHome();

  await user.press(screen.getByRole('button', { name: 'Romance' }));
  await user.type(screen.getByLabelText('Search books'), 'zzqxv');

  expect(
    await screen.findByRole('header', {
      name: 'No books match "zzqxv" in Romance',
    }),
  ).toBeOnTheScreen();

  await user.press(screen.getByRole('button', { name: 'Clear filters' }));

  expect(await screen.findByText('Pride and Prejudice')).toBeOnTheScreen();
  expect(screen.getByLabelText('Search books').props.value).toBe('');
  expect(screen.getByRole('button', { name: 'Romance' })).not.toBeSelected();
});
