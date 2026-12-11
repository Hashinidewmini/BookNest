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
import { authApi } from '../src/features/auth/authApi';
import { booksApi } from '../src/features/books/booksApi';
import { AppNavigator } from '../src/navigation';
import { clearToken, getToken, saveToken } from '../src/services/secureStorage';

const emily = {
  id: 1,
  username: 'emilys',
  email: 'emily.johnson@x.dummyjson.com',
  firstName: 'Emily',
  lastName: 'Johnson',
  image: 'https://dummyjson.com/icon/emilys/128',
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

/** Renders the whole app (fresh store) the same way App.tsx does. */
async function renderApp() {
  store = makeStore();
  await render(
    <Provider store={store}>
      <NavigationContainer>
        <AppNavigator />
      </NavigationContainer>
    </Provider>,
  );
}

/**
 * The native stack draws its header title natively, so in Jest the title is
 * only a `title` prop on the header config, not visible text. This waits until
 * a header with that title exists.
 */
async function expectHeaderTitle(title: string) {
  await waitFor(() =>
    expect(
      screen.container.queryAll(node => node.props.title === title),
    ).not.toHaveLength(0),
  );
}

beforeEach(async () => {
  fetchMock.mockReset();
  // Once logged in, Home searches for books. By default that search finds
  // nothing; each test's `mockResolvedValueOnce` replies still come first.
  fetchMock.mockImplementation(async () =>
    jsonResponse({ numFound: 0, docs: [] }),
  );
  globalThis.fetch = fetchMock;
  await clearToken();
});

afterEach(async () => {
  store.dispatch(authApi.util.resetApiState());
  store.dispatch(booksApi.util.resetApiState());
  await new Promise<void>(resolve => setTimeout(resolve, 20));
});

afterAll(() => {
  globalThis.fetch = realFetch;
});

describe('Login', () => {
  test('shows error messages when submitted empty', async () => {
    const user = userEvent.setup();
    await renderApp();

    await user.press(await screen.findByRole('button', { name: 'Log in' }));

    expect(await screen.findByText('Username is required')).toBeTruthy();
    expect(screen.getByText('Password is required')).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  test('logs in, saves the token and greets the user on Home', async () => {
    const user = userEvent.setup();
    fetchMock.mockResolvedValueOnce(
      jsonResponse({ ...emily, accessToken: 'tok', refreshToken: 'r' }),
    );
    await renderApp();

    await user.type(await screen.findByLabelText('Username'), 'emilys');
    await user.type(screen.getByLabelText('Password'), 'emilyspass');
    await user.press(screen.getByRole('button', { name: 'Log in' }));

    await expectHeaderTitle('Hi, Emily');
    expect(await getToken()).toBe('tok');
  });

  test('shows the server message when the password is wrong', async () => {
    const user = userEvent.setup();
    fetchMock.mockResolvedValueOnce(
      jsonResponse({ message: 'Invalid credentials' }, 400),
    );
    await renderApp();

    await user.type(await screen.findByLabelText('Username'), 'emilys');
    await user.type(screen.getByLabelText('Password'), 'wrongpass');
    await user.press(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByText('Invalid credentials')).toBeTruthy();
    expect(await getToken()).toBeNull();
  });
});

describe('Register', () => {
  test('passwords that do not match show an error', async () => {
    const user = userEvent.setup();
    await renderApp();
    await user.press(
      await screen.findByRole('button', { name: 'Create an account' }),
    );

    await user.type(await screen.findByLabelText('First name'), 'Ada');
    await user.type(screen.getByLabelText('Last name'), 'Lovelace');
    await user.type(screen.getByLabelText('Username'), 'ada');
    await user.type(screen.getByLabelText('Email'), 'ada@example.com');
    await user.type(screen.getByLabelText('Password'), 'secret1');
    await user.type(screen.getByLabelText('Confirm password'), 'secret2');
    await user.press(screen.getByRole('button', { name: 'Create account' }));

    expect(await screen.findByText("Passwords don't match")).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  test('success goes back to Login with a message and the username filled in', async () => {
    const user = userEvent.setup();
    fetchMock.mockResolvedValueOnce(
      jsonResponse({ ...emily, id: 209, username: 'ada' }),
    );
    await renderApp();
    await user.press(
      await screen.findByRole('button', { name: 'Create an account' }),
    );

    await user.type(await screen.findByLabelText('First name'), 'Ada');
    await user.type(screen.getByLabelText('Last name'), 'Lovelace');
    await user.type(screen.getByLabelText('Username'), 'ada');
    await user.type(screen.getByLabelText('Email'), 'ada@example.com');
    await user.type(screen.getByLabelText('Password'), 'secret1');
    await user.type(screen.getByLabelText('Confirm password'), 'secret1');
    await user.press(screen.getByRole('button', { name: 'Create account' }));

    expect(await screen.findByText(/Account created!/)).toBeTruthy();
    expect(screen.getByLabelText('Username').props.value).toBe('ada');

    const request = fetchMock.mock.calls[0]?.[0] as Request;
    expect(request.url).toBe('https://dummyjson.com/users/add');
    expect(await request.json()).toEqual({
      firstName: 'Ada',
      lastName: 'Lovelace',
      username: 'ada',
      email: 'ada@example.com',
      password: 'secret1',
    });
  });
});

describe('Session', () => {
  test('a saved token restores the user on start', async () => {
    await saveToken('saved-token');
    fetchMock.mockResolvedValueOnce(jsonResponse(emily));

    await renderApp();

    await expectHeaderTitle('Hi, Emily');
  });

  test('Profile shows the user, and Log out returns to Login', async () => {
    const user = userEvent.setup();
    await saveToken('saved-token');
    fetchMock.mockResolvedValueOnce(jsonResponse(emily));
    await renderApp();

    await user.press(await screen.findByRole('button', { name: /Profile/ }));
    expect(
      await screen.findByRole('header', { name: 'Emily Johnson' }),
    ).toBeTruthy();
    expect(screen.getByText('@emilys')).toBeTruthy();
    expect(screen.getByText('EJ')).toBeTruthy();
    expect(screen.getByText(emily.email)).toBeTruthy();

    await user.press(screen.getByRole('button', { name: 'Log out' }));

    expect(
      await screen.findByRole('header', { name: 'Welcome back' }),
    ).toBeTruthy();
    expect(await getToken()).toBeNull();
    expect(store.getState().auth.user).toBeNull();
  });
});
