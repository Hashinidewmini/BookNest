import * as Keychain from 'react-native-keychain';

/**
 * Saves the login token in the phone's secure storage
 * (Keychain on iOS, Keystore-encrypted storage on Android).
 *
 * The token is a secret, like a password, so it never goes into
 * AsyncStorage or Redux persist. Those save plain, unencrypted files.
 */

// The name our entry is saved under, so it can't clash with other entries.
const SERVICE = 'booknest.auth';
// Keychain stores a "username + password" pair. We only need the password slot
// for the token, so the username is just a fixed label.
const TOKEN_LABEL = 'accessToken';

export async function saveToken(token: string): Promise<void> {
  await Keychain.setGenericPassword(TOKEN_LABEL, token, { service: SERVICE });
}

/** Returns the saved token, or `null` if there is none (or it can't be read). */
export async function getToken(): Promise<string | null> {
  try {
    const credentials = await Keychain.getGenericPassword({ service: SERVICE });
    return credentials ? credentials.password : null;
  } catch {
    // A broken or unreadable entry is treated as "not logged in".
    return null;
  }
}

export async function clearToken(): Promise<void> {
  await Keychain.resetGenericPassword({ service: SERVICE });
}
