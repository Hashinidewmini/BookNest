import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { render, screen, userEvent } from '@testing-library/react-native';
import { Provider } from 'react-redux';

import { makeStore } from '../src/app/store';
import { booksApi } from '../src/features/books/booksApi';
import { RootNavigator } from '../src/navigation';

const emily = {
  id: 1,
  username: 'emilys',
  email: 'emily.johnson@x.dummyjson.com',
  firstName: 'Emily',
  lastName: 'Johnson',
  image: 'https://dummyjson.com/icon/emilys/128',
};

/** A small fake Open Library search reply. */
const classics = {
  numFound: 2,
  docs: [
    {
      key: '/works/OL27448W',
      title: 'The Lord of the Rings',
      author_name: ['J.R.R. Tolkien'],
      cover_i: 14625765,
      first_publish_year: 1954,
    },
    {
      key: '/works/OL66554W',
      title: 'Pride and Prejudice',
      author_name: ['Jane Austen'],
      first_publish_year: 1813,
    },
  ],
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

beforeEach(() => {
  fetchMock.mockReset();
  // Book details (/works/…) get a small work; every search gets the classics.
  fetchMock.mockImplementation(async (request: Request) =>
    request.url.includes('/works/')
      ? jsonResponse({ title: 'The Lord of the Rings' })
      : jsonResponse(classics),
  );
  globalThis.fetch = fetchMock;
});

// Clear RTK Query's cache timers so none run after the test ends.
afterEach(async () => {
  store.dispatch(booksApi.util.resetApiState());
  await new Promise<void>(resolve => setTimeout(resolve, 20));
});

afterAll(() => {
  globalThis.fetch = realFetch;
});

/**
 * Screens now read the user from Redux, so the navigator needs a store.
 * When logged in, the store starts with Emily already logged in.
 */
function renderNavigator(isLoggedIn: boolean) {
  store = makeStore({
    auth: {
      user: isLoggedIn ? emily : null,
      token: isLoggedIn ? 'tok' : null,
      status: 'ready',
    },
  });
  return render(
    <Provider store={store}>
      <NavigationContainer>
        <RootNavigator isLoggedIn={isLoggedIn} />
      </NavigationContainer>
    </Provider>,
  );
}

describe('logged out', () => {
  test('shows Login and can go to Register', async () => {
    const user = userEvent.setup();
    await renderNavigator(false);

    expect(screen.getByRole('header', { name: 'Welcome back' })).toBeTruthy();

    await user.press(screen.getByRole('button', { name: 'Create an account' }));

    expect(
      await screen.findByRole('header', { name: 'Join BookNest' }),
    ).toBeTruthy();
  });
});

describe('logged in', () => {
  test('shows Home and the three tabs', async () => {
    await renderNavigator(true);

    expect(
      await screen.findByRole('header', { name: 'Find your next book' }),
    ).toBeTruthy();
    expect(screen.getByRole('button', { name: /Home/ })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Favourites/ })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Profile/ })).toBeTruthy();
  });

  test('tapping a book card opens Details for that work', async () => {
    const user = userEvent.setup();
    await renderNavigator(true);

    await user.press(
      await screen.findByRole('button', {
        name: 'The Lord of the Rings by J.R.R. Tolkien, 1954',
      }),
    );

    expect(
      await screen.findByRole('header', { name: 'The Lord of the Rings' }),
    ).toBeTruthy();
    const workUrls = fetchMock.mock.calls
      .map(call => (call[0] as Request).url)
      .filter(url => url.includes('/works/'));
    expect(workUrls).toEqual(['https://openlibrary.org/works/OL27448W.json']);
  });

  test('switches to the Profile tab', async () => {
    const user = userEvent.setup();
    await renderNavigator(true);

    await user.press(screen.getByRole('button', { name: /Profile/ }));

    expect(
      await screen.findByRole('header', { name: 'Emily Johnson' }),
    ).toBeTruthy();
  });
});

describe('Home book list', () => {
  test('shows loading, then the default classics list', async () => {
    await renderNavigator(true);

    expect(screen.getByText('Loading books')).toBeOnTheScreen();
    expect(await screen.findByText('Pride and Prejudice')).toBeOnTheScreen();
    expect(screen.getByText('Jane Austen')).toBeOnTheScreen();

    const url = new URL((fetchMock.mock.calls[0]?.[0] as Request).url);
    expect(url.searchParams.get('q')).toBe('subject:classics');
    expect(url.searchParams.get('sort')).toBe('readinglog');
  });

  test('shows an error with Retry, and Retry loads the list', async () => {
    const user = userEvent.setup();
    fetchMock.mockResolvedValueOnce(jsonResponse({ error: 'oops' }, 500));
    await renderNavigator(true);

    await user.press(await screen.findByRole('button', { name: 'Retry' }));

    expect(await screen.findByText('Pride and Prejudice')).toBeOnTheScreen();
  });

  test('shows an empty state when there are no books', async () => {
    fetchMock.mockImplementation(async () =>
      jsonResponse({ numFound: 0, docs: [] }),
    );
    await renderNavigator(true);

    expect(
      await screen.findByRole('header', { name: 'No books found' }),
    ).toBeOnTheScreen();
  });
});
