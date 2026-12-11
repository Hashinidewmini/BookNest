import React from 'react';
import {
  fireEvent,
  render,
  screen,
  userEvent,
} from '@testing-library/react-native';

import type { Book } from '../src/features/books/book';
import { BookCard } from '../src/features/books/components/BookCard';

const dune: Book = {
  id: 'OL893415W',
  title: 'Dune',
  authors: ['Frank Herbert'],
  coverId: 11481354,
  firstPublishYear: 1965,
};

test('shows title, author and year, and loads the medium cover', async () => {
  await render(<BookCard book={dune} onPress={jest.fn()} />);

  expect(screen.getByText('Dune')).toBeOnTheScreen();
  expect(screen.getByText('Frank Herbert')).toBeOnTheScreen();
  expect(screen.getByText('1965')).toBeOnTheScreen();
  expect(screen.getByTestId('book-cover').props.source).toEqual({
    uri: 'https://covers.openlibrary.org/b/id/11481354-M.jpg',
  });
});

test('shows a placeholder when there is no cover, author or year', async () => {
  await render(
    <BookCard
      book={{ ...dune, authors: [], coverId: null, firstPublishYear: null }}
      onPress={jest.fn()}
    />,
  );

  expect(screen.getByTestId('book-cover-placeholder')).toBeOnTheScreen();
  expect(screen.queryByTestId('book-cover')).toBeNull();
  expect(screen.getByText('Unknown author')).toBeOnTheScreen();
  expect(screen.queryByText('1965')).toBeNull();
});

test('swaps to the placeholder when the cover fails to load', async () => {
  await render(<BookCard book={dune} onPress={jest.fn()} />);

  await fireEvent(screen.getByTestId('book-cover'), 'error');

  expect(screen.getByTestId('book-cover-placeholder')).toBeOnTheScreen();
});

test('is one accessible button that calls onPress', async () => {
  const user = userEvent.setup();
  const onPress = jest.fn();
  await render(<BookCard book={dune} onPress={onPress} />);

  await user.press(
    screen.getByRole('button', { name: 'Dune by Frank Herbert, 1965' }),
  );

  expect(onPress).toHaveBeenCalledTimes(1);
});
