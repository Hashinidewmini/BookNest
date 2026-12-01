import React from 'react';
import { render, screen, userEvent } from '@testing-library/react-native';

import {
  Avatar,
  Button,
  Chip,
  EmptyState,
  ErrorState,
  Loader,
  TextField,
} from '../src/components';
import { getInitials } from '../src/components/Avatar';
import { sizes } from '../src/theme';

describe('Avatar', () => {
  test('shows the initials with an accessible label', async () => {
    await render(<Avatar firstName="Emily" lastName="Johnson" />);

    expect(screen.getByText('EJ')).toBeTruthy();
    expect(
      screen.getByRole('image', { name: 'Profile picture of Emily Johnson' }),
    ).toBeTruthy();
  });

  test('getInitials handles lowercase, spaces and a missing name', () => {
    expect(getInitials('ada', 'lovelace')).toBe('AL');
    expect(getInitials('  Ada ', '')).toBe('A');
  });
});

describe('Button', () => {
  test('calls onPress when pressed', async () => {
    const user = userEvent.setup();
    const onPress = jest.fn();
    await render(<Button title="Save" onPress={onPress} />);

    await user.press(screen.getByRole('button', { name: 'Save' }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  test('is disabled and busy while loading, and ignores presses', async () => {
    const user = userEvent.setup();
    const onPress = jest.fn();
    await render(<Button title="Save" onPress={onPress} loading />);

    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toBeDisabled();
    expect(button).toBeBusy();

    await user.press(button);
    expect(onPress).not.toHaveBeenCalled();
  });

  test('ignores presses when disabled', async () => {
    const user = userEvent.setup();
    const onPress = jest.fn();
    await render(<Button title="Save" onPress={onPress} disabled />);

    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toBeDisabled();

    await user.press(button);
    expect(onPress).not.toHaveBeenCalled();
  });
});

describe('Chip', () => {
  test('shows selected state and has a 44pt touch area', async () => {
    await render(<Chip label="Fiction" selected onPress={jest.fn()} />);

    const chip = screen.getByRole('button', { name: 'Fiction' });
    expect(chip).toBeSelected();

    const { top, bottom } = chip.props.hitSlop;
    expect(sizes.chipHeight + top + bottom).toBeGreaterThanOrEqual(
      sizes.minTouch,
    );
  });
});

describe('ErrorState', () => {
  test('shows the message and Retry calls onRetry', async () => {
    const user = userEvent.setup();
    const onRetry = jest.fn();
    await render(
      <ErrorState message="Could not load books" onRetry={onRetry} />,
    );

    expect(screen.getByText('Could not load books')).toBeOnTheScreen();
    await user.press(screen.getByRole('button', { name: 'Retry' }));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

describe('EmptyState', () => {
  test('shows title, message and optional action', async () => {
    const user = userEvent.setup();
    const onPress = jest.fn();
    await render(
      <EmptyState
        title="No books found"
        message="Try another search."
        action={{ label: 'Search', onPress }}
      />,
    );

    expect(
      screen.getByRole('header', { name: 'No books found' }),
    ).toBeOnTheScreen();
    expect(screen.getByText('Try another search.')).toBeOnTheScreen();
    await user.press(screen.getByRole('button', { name: 'Search' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});

describe('Loader', () => {
  test('shows its message', async () => {
    await render(<Loader message="Loading books" />);
    expect(screen.getByText('Loading books')).toBeOnTheScreen();
  });
});

describe('TextField', () => {
  test('lets the user type and shows an error', async () => {
    const user = userEvent.setup();
    const onChangeText = jest.fn();
    await render(
      <TextField label="Email" error="Required" onChangeText={onChangeText} />,
    );

    await user.type(screen.getByLabelText('Email'), 'a@b.c');

    expect(onChangeText).toHaveBeenLastCalledWith('a@b.c');
    expect(screen.getByText('Required')).toBeOnTheScreen();
  });
});
