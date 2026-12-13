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

/** What Home's search returns: a full book and one with almost no data. */
const searchReply = {
  numFound: 2,
  docs: [
    {
      key: '/works/OL27448W',
      title: 'The Lord of the Rings',
      author_name: ['J.R.R. Tolkien'],
      first_publish_year: 1954,
    },
    { key: '/works/OL1W', title: 'Mystery book' },
  ],
};

/** The work details Open Library would send for each ID. */
const works: Record<string, unknown> = {
  OL27448W: {
    title: 'The Lord of the Rings',
    description: { type: '/type/text', value: 'An epic about a ring.' },
    covers: [14625765],
    subjects: ['Fantasy', 'series:LOTR', 'Middle Earth'],
    first_publish_date: 'October 1, 1954',
    authors: [{ author: { key: '/authors/OL26320A' } }],
  },
  OL1W: { title: 'Mystery book' },
};

/** Author names, by author ID. */
const authors: Record<string, unknown> = {
  OL26320A: { name: 'J.R.R. Tolkien' },
};

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

const fetchMock = jest.fn();
const realFetch = globalThis.fetch;
let store: ReturnType<typeof makeStore>;

/** A tiny fake Open Library that answers by URL. */
async function fakeOpenLibrary(request: Request) {
  const { pathname } = new URL(request.url);
  const workId = /^\/works\/(\w+)\.json$/.exec(pathname)?.[1];
  if (workId) {
    return workId in works
      ? jsonResponse(works[workId])
      : jsonResponse({ error: 'notfound' }, 404);
  }
  const authorId = /^\/authors\/(\w+)\.json$/.exec(pathname)?.[1];
  if (authorId) {
    return authorId in authors
      ? jsonResponse(authors[authorId])
      : jsonResponse({ error: 'notfound' }, 404);
  }
  return jsonResponse(searchReply);
}

beforeEach(() => {
  fetchMock.mockReset();
  fetchMock.mockImplementation(fakeOpenLibrary);
  globalThis.fetch = fetchMock;
});

afterEach(async () => {
  store.dispatch(booksApi.util.resetApiState());
  await new Promise<void>(resolve => setTimeout(resolve, 20));
});

afterAll(() => {
  globalThis.fetch = realFetch;
});

/** Renders the logged-in app and taps a book on Home to open Details. */
async function openDetails(bookLabel: RegExp) {
  const user = userEvent.setup();
  store = makeStore({ auth: { user: emily, token: 'tok', status: 'ready' } });
  await render(
    <Provider store={store}>
      <NavigationContainer>
        <RootNavigator isLoggedIn />
      </NavigationContainer>
    </Provider>,
  );
  await user.press(await screen.findByRole('button', { name: bookLabel }));
  return user;
}

test('shows the cover, title, author, description and cleaned subjects', async () => {
  await openDetails(/^The Lord of the Rings/);

  expect(
    await screen.findByRole('header', { name: 'The Lord of the Rings' }),
  ).toBeOnTheScreen();
  expect(screen.getByText('An epic about a ring.')).toBeOnTheScreen();
  expect(screen.getByText('First published October 1, 1954')).toBeOnTheScreen();
  // The author's name comes from a second, small request.
  expect(await screen.findByText('by J.R.R. Tolkien')).toBeOnTheScreen();
  expect(screen.getByTestId('book-cover').props.source).toEqual({
    uri: 'https://covers.openlibrary.org/b/id/14625765-L.jpg',
  });
  // Subjects as chips; the "series:" tag is dropped.
  expect(screen.getByText('Fantasy')).toBeOnTheScreen();
  expect(screen.getByText('Middle Earth')).toBeOnTheScreen();
  expect(screen.queryByText('series:LOTR')).toBeNull();

  const workRequest = fetchMock.mock.calls
    .map(call => (call[0] as Request).url)
    .find(url => url.includes('/works/'));
  expect(workRequest).toBe('https://openlibrary.org/works/OL27448W.json');
});

test('missing data shows a placeholder cover, a note and no Subjects', async () => {
  await openDetails(/^Mystery book/);

  expect(
    await screen.findByRole('header', { name: 'Mystery book' }),
  ).toBeOnTheScreen();
  expect(screen.getByText('No description available.')).toBeOnTheScreen();
  expect(screen.getByTestId('book-cover-placeholder')).toBeOnTheScreen();
  expect(screen.queryByRole('header', { name: 'Subjects' })).toBeNull();
  // No author linked, so no "by ..." line.
  expect(screen.queryByText(/^by /)).toBeNull();
});

test('an error shows Retry, and Retry loads the book', async () => {
  // The first work request fails, later ones work.
  fetchMock.mockImplementation(async (request: Request) => {
    if (request.url.includes('/works/')) {
      fetchMock.mockImplementation(fakeOpenLibrary);
      return jsonResponse({ error: 'oops' }, 500);
    }
    return fakeOpenLibrary(request);
  });
  const user = await openDetails(/^The Lord of the Rings/);

  await user.press(await screen.findByRole('button', { name: 'Retry' }));

  expect(
    await screen.findByRole('header', { name: 'The Lord of the Rings' }),
  ).toBeOnTheScreen();
});

test('the header heart saves a book summary with author and year', async () => {
  const user = await openDetails(/^The Lord of the Rings/);
  await screen.findByText('by J.R.R. Tolkien');

  // Book cards on Home have hearts too, so pick the header one by its testID.
  const heart = () => screen.getByTestId('details-favourite-button');
  expect(heart()).toHaveAccessibleName('Add to favourites');
  await waitFor(() => expect(heart()).toBeEnabled());
  await user.press(heart());

  await waitFor(() => expect(heart()).toBeSelected());
  expect(heart()).toHaveAccessibleName('Remove from favourites');
  expect(store.getState().favourites.items.OL27448W).toEqual({
    id: 'OL27448W',
    title: 'The Lord of the Rings',
    authors: ['J.R.R. Tolkien'],
    coverId: 14625765,
    // The year is taken from "October 1, 1954".
    firstPublishYear: 1954,
    addedAt: expect.any(Number),
  });

  await user.press(heart());

  await waitFor(() => expect(store.getState().favourites.items).toEqual({}));
  expect(heart()).toHaveAccessibleName('Add to favourites');
});
