/**
 * Every navigator's list of screens and the params each screen needs.
 * `undefined` means "this screen takes no params".
 * Keeping all of them here gives the whole app one place to check routes.
 */
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type {
  CompositeScreenProps,
  NavigatorScreenParams,
} from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

/** Logged-out screens. Login gets the new username after a successful sign-up. */
export type AuthStackParamList = {
  Login: { registeredUsername?: string } | undefined;
  Register: undefined;
};

/** Details only gets the book's Open Library work ID. */
export type DetailsParams = { workId: string };

/**
 * Any stack that has a Details screen. Both Home and Favourites stacks match
 * this, so the one DetailsScreen can be used in both.
 */
export type DetailsParamList = { Details: DetailsParams };

/** The stack inside the Home tab. */
export type HomeStackParamList = {
  Home: undefined;
  Details: DetailsParams;
};

/** The stack inside the Favourites tab: the saved list, then a book's details. */
export type FavouritesStackParamList = {
  FavouritesList: undefined;
  Details: DetailsParams;
};

/** Logged-in bottom tabs. A tab that holds a stack takes that stack's params. */
export type MainTabsParamList = {
  HomeTab: NavigatorScreenParams<HomeStackParamList>;
  Favourites: NavigatorScreenParams<FavouritesStackParamList>;
  Profile: undefined;
};

/** The top level: either the Auth flow or the Main flow is shown. */
export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  Main: NavigatorScreenParams<MainTabsParamList>;
};

// ----- Props helpers for screens -----

export type AuthStackScreenProps<T extends keyof AuthStackParamList> =
  NativeStackScreenProps<AuthStackParamList, T>;

export type MainTabsScreenProps<T extends keyof MainTabsParamList> =
  BottomTabScreenProps<MainTabsParamList, T>;

/** Home stack screens can use stack actions *and* tab actions, so the two prop types are combined. */
export type HomeStackScreenProps<T extends keyof HomeStackParamList> =
  CompositeScreenProps<
    NativeStackScreenProps<HomeStackParamList, T>,
    MainTabsScreenProps<keyof MainTabsParamList>
  >;

/** Same idea for the Favourites stack (it can also switch tabs, e.g. to Home). */
export type FavouritesStackScreenProps<
  T extends keyof FavouritesStackParamList,
> = CompositeScreenProps<
  NativeStackScreenProps<FavouritesStackParamList, T>,
  MainTabsScreenProps<keyof MainTabsParamList>
>;

// Tells React Navigation about our routes, so even a plain `useNavigation()`
// call is type-checked. It must be an interface so TypeScript can merge it
// into the library's own (empty) declaration.
declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
