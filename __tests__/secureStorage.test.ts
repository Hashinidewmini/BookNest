import * as Keychain from 'react-native-keychain';

import { clearToken, getToken, saveToken } from '../src/services/secureStorage';

beforeEach(async () => {
  await clearToken();
});

test('returns null when nothing is saved', async () => {
  expect(await getToken()).toBeNull();
});

test('saves, reads and clears the token', async () => {
  await saveToken('abc123');
  expect(await getToken()).toBe('abc123');

  await clearToken();
  expect(await getToken()).toBeNull();
});

test('uses Keychain with our own service name', async () => {
  await saveToken('abc123');
  expect(Keychain.setGenericPassword).toHaveBeenCalledWith(
    'accessToken',
    'abc123',
    { service: 'booknest.auth' },
  );
});

test('returns null if Keychain fails to read', async () => {
  jest
    .mocked(Keychain.getGenericPassword)
    .mockRejectedValueOnce(new Error('locked'));
  expect(await getToken()).toBeNull();
});
