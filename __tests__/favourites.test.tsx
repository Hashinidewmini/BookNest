import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import {
  render,
  screen,
  userEvent,
  waitFor,
  within,
} from '@testing-library/react-native';
import { Provider } from 'react-redux';

import { makeStore } from '../src/app/store';
import { booksApi } from '../src/features/books/booksApi';
import { RootNavigator } from '../src/navigation';

// Screen tests on this PC can be slow on the first run.
jest.setTimeout(20000);

const emily = {
  id: 1,
  username: 'emilys',
  email: 'emily.johnson@x.dummyjson.com',
  firstName: 'Emily',
  lastName: 'Johnson',
  image: 'https://dummyjson.com/icon/emilys/128',
};

/** Home's default list: one book is enough. */
const searchReply = {
  numFound: 1,
  docs: [
    {
      key: '/works/OL27482W',
      title: 'The Hobbit',
      author_name: ['J.R.R. Tolkien'],
      first_publish_year: 1937,
    },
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

beforeEach(() => {
  fetchMock.mockReset();
  // A tiny fake Open Library: the work page, or the search results.
  fetchMock.mockImplementation(async (request: Request) =>
    request.url.includes('/works/')
      ? jsonResponse({ title: 'The Hobbit' })
      : jsonResponse(searchReply),
  );
  globalThis.fetch = fetchMock;
});

afterEach(async () => {
  store.dispatch(booksApi.util.resetApiState());
  await new Promise<void>(resolve => setTimeout(resolve, 20));
});

afterAll(() => {
  globalThis.fetch = realFetch;
});

/** Renders the logged-in app (it starts on Home). */
async function renderApp() {
  const user = userEvent.setup();
  store = makeStore({ auth: { user: emily, token: 'tok', status: 'ready' } });
  await render(
    <Provider store={store}>
      <NavigationContainer>
        <RootNavigator isLoggedIn />
      </NavigationContainer>
    </Provider>,
  );
  return user;
}

const favouritesTab = () => screen.getByRole('button', { name: /^Favourites/ });

test('with no favourites it shows an empty state, and Find books opens Home', async () => {
  const user = await renderApp();

  await user.press(favouritesTab());

  expect(
    await screen.findByRole('header', { name: 'No favourites yet' }),
  ).toBeOnTheScreen();

  await user.press(screen.getByRole('button', { name: 'Find books' }));

  expect(
    await screen.findByRole('header', { name: 'Find your next book' }),
  ).toBeOnTheScreen();
});

test('a book hearted on Home shows on Favourites and opens its details there', async () => {
  const user = await renderApp();

  // Heart the book on Home's list.
  const card = await screen.findByRole('button', {
    name: 'The Hobbit by J.R.R. Tolkien, 1937',
  });
  expect(card).toBeOnTheScreen();
  await user.press(screen.getByRole('button', { name: 'Add to favourites' }));

  await user.press(favouritesTab());

  // The saved book is listed, and tapping it opens Details in this tab.
  const list = await screen.findByTestId('favourites-list');
  await user.press(
    within(list).getByRole('button', {
      name: 'The Hobbit by J.R.R. Tolkien, 1937',
    }),
  );
  expect(
    await screen.findByRole('header', { name: 'The Hobbit' }),
  ).toBeOnTheScreen();
  expect(fetchMock.mock.calls.map(call => (call[0] as Request).url)).toContain(
    'https://openlibrary.org/works/OL27482W.json',
  );
});

test('tapping the heart on Favourites removes the book', async () => {
  const user = await renderApp();
  await screen.findByRole('button', {
    name: 'The Hobbit by J.R.R. Tolkien, 1937',
  });
  await user.press(screen.getByRole('button', { name: 'Add to favourites' }));
  await user.press(favouritesTab());

  const list = await screen.findByTestId('favourites-list');
  await user.press(
    within(list).getByRole('button', { name: 'Remove from favourites' }),
  );

  expect(
    await screen.findByRole('header', { name: 'No favourites yet' }),
  ).toBeOnTheScreen();
  await waitFor(() => expect(store.getState().favourites.items).toEqual({}));
});
