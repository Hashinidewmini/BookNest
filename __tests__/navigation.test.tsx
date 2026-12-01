import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { render, screen, userEvent } from '@testing-library/react-native';
import { Provider } from 'react-redux';

import { makeStore } from '../src/app/store';
import { RootNavigator } from '../src/navigation';

const emily = {
  id: 1,
  username: 'emilys',
  email: 'emily.johnson@x.dummyjson.com',
  firstName: 'Emily',
  lastName: 'Johnson',
  image: 'https://dummyjson.com/icon/emilys/128',
};

/**
 * Screens now read the user from Redux, so the navigator needs a store.
 * When logged in, the store starts with Emily already logged in.
 */
function renderNavigator(isLoggedIn: boolean) {
  const store = makeStore({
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
      screen.getByRole('header', { name: 'Find your next book' }),
    ).toBeTruthy();
    expect(screen.getByRole('button', { name: /Home/ })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Favourites/ })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Profile/ })).toBeTruthy();
  });

  test('opens Details with the work ID', async () => {
    const user = userEvent.setup();
    await renderNavigator(true);

    await user.press(screen.getByRole('button', { name: 'Open sample book' }));

    expect(await screen.findByText('Work ID: OL27448W')).toBeTruthy();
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
