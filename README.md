# BookNest

**Find your next book.** BookNest is a React Native app for discovering books, reading about them and keeping a list of favourites. Its main feature is a **Smart search** that combines what you type with subject filters and only searches once you pause typing.

> Built for the **IN3210** assignment. Theme: _Books & Reading_. Twist: _Smart search_.

---

## Contents

- [Features](#features)
- [Screenshots](#screenshots)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Available scripts](#available-scripts)
- [Project structure](#project-structure)
- [Architecture overview](#architecture-overview)
- [State management: why Redux Toolkit + RTK Query](#state-management-why-redux-toolkit--rtk-query)
- [Key decisions](#key-decisions)
- [How Smart search works](#how-smart-search-works)
- [Theming (light and dark)](#theming-light-and-dark)
- [Accessibility](#accessibility)
- [Testing](#testing)
- [Known limitations](#known-limitations)
- [AI usage](#ai-usage)
- [Credits](#credits)

---

## Features

| Area               | What it does                                                                                                                                                                                 |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Accounts**       | Log in and register, with form validation (react-hook-form + zod). The login token is stored encrypted in the device keychain, and the session is restored automatically when the app opens. |
| **Book list**      | Home shows popular books from [Open Library](https://openlibrary.org) (most read first), with covers, authors and year.                                                                      |
| **Smart search**   | Debounced search (400 ms), combined with one subject chip (Fiction, Fantasy, Science, History, Romance, Biography). No request is sent for 1-letter queries.                                 |
| **Book details**   | Large cover, author, first-published date, description and subjects. Each book is fetched by its work ID and cached.                                                                         |
| **Favourites**     | A heart on every book. Favourites are saved on the device and survive closing the app. They open in their own tab, newest first.                                                             |
| **Appearance**     | Light and dark themes. On Profile you can pick **System** (follows the phone), **Light** or **Dark**, and the choice is remembered.                                                          |
| **Reliable lists** | Every list that loads from the network has a loading state, an error state with a **Retry** button, and an empty state.                                                                      |

## Screenshots

|                                                            Login                                                            |                                                              Home                                                              |                                                                   Smart search                                                                   |
| :-------------------------------------------------------------------------------------------------------------------------: | :----------------------------------------------------------------------------------------------------------------------------: | :----------------------------------------------------------------------------------------------------------------------------------------------: |
|           <img src="docs/screenshots/login.png" width="220" alt="Login screen with username and password fields">           | <img src="docs/screenshots/home.png" width="220" alt="Home screen with search box, subject chips and a list of popular books"> | <img src="docs/screenshots/smart-search.png" width="220" alt="Search for 'dragon' with the Fantasy chip selected, showing fantasy dragon books"> |
|                                                         **Details**                                                         |                                                         **Favourites**                                                         |                                                             **Profile (dark theme)**                                                             |
| <img src="docs/screenshots/details.png" width="220" alt="Details screen for 1984 with large cover, author and description"> |              <img src="docs/screenshots/favourites.png" width="220" alt="Favourites tab listing two saved books">              |             <img src="docs/screenshots/profile-dark.png" width="220" alt="Profile screen in dark theme with the Appearance setting">             |

_Screenshots taken on the Android emulator (Medium Phone, API 37)._

## Tech stack

| Concern        | Choice                                                                                                                           |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Framework      | React Native **0.88.1** (CLI, not Expo), React **19.3**, New Architecture, Hermes, edge-to-edge display                          |
| Language       | TypeScript (strict mode)                                                                                                         |
| Navigation     | React Navigation 7: native stack + bottom tabs                                                                                   |
| State and data | Redux Toolkit 2 with **RTK Query** for every API call                                                                            |
| Persistence    | redux-persist on **AsyncStorage** (favourites, theme choice)                                                                     |
| Secure storage | **react-native-keychain** for the auth token                                                                                     |
| Forms          | react-hook-form + **zod** schemas                                                                                                |
| Icons          | Feather (`@react-native-vector-icons/feather`)                                                                                   |
| Tests          | Jest + React Native Testing Library                                                                                              |
| APIs           | [Open Library](https://openlibrary.org/developers/api) (books, covers), [DummyJSON](https://dummyjson.com/docs/auth) (demo auth) |

## Getting started

### Prerequisites

- **Node.js 22.11 or newer**
- **JDK 17 or newer** (the project is built with JDK 21)
- **Android Studio** with an Android SDK (compile SDK 37, min SDK 24) and an emulator or a device
- Follow the official [React Native environment setup](https://reactnative.dev/docs/set-up-your-environment) for Android first.

### 1. Install

```sh
git clone <your-repo-url> BookNest
cd BookNest
npm install
```

### 2. Start Metro (the JavaScript dev server)

```sh
npm start
```

### 3. Build and run on Android

In a second terminal, with an emulator running or a device connected:

```sh
npm run android
```

**On a low-memory machine (8 GB RAM)**, build only for the emulator's CPU type with fewer Gradle workers:

```sh
npm run android:lite                    # uses Metro on port 8083
npm run android:lite -- --no-packager   # if Metro is already running
```

> After installing a package that has native code, rebuild with `npm run android`. Reloading Metro is not enough.

### 4. Log in

The app uses DummyJSON's demo auth server. Use the demo account:

| Username | Password     |
| -------- | ------------ |
| `emilys` | `emilyspass` |

Registering works and validates the form, but DummyJSON doesn't really save new accounts, so log in with the demo user afterwards.

### Troubleshooting (Windows)

| Problem                                                                                    | Fix                                                                                                                   |
| ------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| `'gradlew.bat' is not recognized`                                                          | In PowerShell: `Remove-Item Env:NoDefaultCurrentDirectoryInExePath`, then run again.                                  |
| `InstallException: ... Broken pipe (32)`                                                   | The emulator's package manager is stuck. Cold-boot it: `adb emu kill`, then `emulator -avd <name> -no-snapshot-load`. |
| Build crashes with `unable to make temporary file`, or the emulator goes offline mid-build | Out of memory. Run `cd android; .\gradlew.bat --stop`, then use `npm run android:lite`.                               |

## Available scripts

| Command                           | What it does                                     |
| --------------------------------- | ------------------------------------------------ |
| `npm start`                       | Start the Metro dev server                       |
| `npm run android`                 | Build, install and launch on Android             |
| `npm run android:lite`            | Same, for the emulator's CPU only, with less RAM |
| `npm test`                        | Run all Jest tests                               |
| `npm run lint`                    | ESLint (`@react-native` config)                  |
| `npm run typecheck`               | TypeScript check (`tsc --noEmit`)                |
| `npm run format` / `format:check` | Prettier                                         |

## Project structure

Code is grouped **by feature**. Code shared by several features lives outside the feature folders.

```
App.tsx                     Root: Redux Provider, ThemeProvider, PersistGate, NavigationContainer
src/
├── app/                    Redux store, typed hooks, redux-persist config
├── components/             Shared UI: Button, Chip, TextField, Loader, ErrorState, EmptyState, ...
├── features/
│   ├── auth/               authApi (RTK Query), authSlice, zod schemas, Login/Register screens
│   ├── books/              booksApi (RTK Query), Book mappers, search rules, BookCard/BookCover, Home/Details screens
│   ├── favourites/         favouritesSlice, FavouriteButton, Favourites screen
│   └── profile/            Profile screen (user info, Appearance setting, log out)
├── hooks/                  useDebounce
├── navigation/             AuthStack, MainTabs, HomeStack, FavouritesStack, param list types
├── services/               secureStorage (Keychain), API error messages
└── theme/                  Design tokens, light/dark palettes, ThemeProvider, makeStyles, themeSlice
__tests__/                  Jest tests (unit, component and screen tests)
docs/screenshots/           Images used in this README
```

## Architecture overview

The app keeps three layers apart. **Screens never call `fetch`**: they use hooks.

```mermaid
flowchart TD
    UI["UI: screens + components<br/>(src/features/*/screens, src/components)"]
    Hooks["Hooks<br/>useSearchBooksQuery, useLoginMutation,<br/>useAppSelector, useTheme, useDebounce"]
    Store["Redux store (src/app/store.ts)"]
    API["RTK Query APIs<br/>booksApi · authApi"]
    Slices["Slices<br/>auth · favourites · theme"]
    OL[("Open Library")]
    DJ[("DummyJSON")]
    AS[("AsyncStorage<br/>favourites, theme")]
    KC[("Keychain<br/>auth token")]

    UI --> Hooks --> Store
    Store --> API
    Store --> Slices
    API --> OL
    API --> DJ
    Slices -- redux-persist --> AS
    Slices -- secureStorage --> KC
```

| Layer     | Where                                                         | Rule                                                                                                                                                                           |
| --------- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **API**   | `features/*/…Api.ts`                                          | Every network call is an RTK Query endpoint. `transformResponse` turns Open Library's raw JSON into a clean `Book` / `BookDetails` type, so screens never see API field names. |
| **State** | `app/store.ts`, `features/*/…Slice.ts`, `theme/themeSlice.ts` | Data the app owns: who is logged in, favourites, theme choice.                                                                                                                 |
| **UI**    | `features/*/screens`, `components`                            | Reads data through hooks. Styles come from the theme (`makeStyles`), never hard-coded colours or numbers.                                                                      |

### Navigation

```
AppNavigator (restores the session, then picks a branch)
├── AuthStack (logged out)
│   ├── Login
│   └── Register
└── MainTabs (logged in)
    ├── Home tab → HomeStack: Home → Details
    ├── Favourites tab → FavouritesStack: Favourites → Details
    └── Profile
```

Each tab has its own copy of **Details**, so _Back_ returns to the tab you came from. All route params are typed in `navigation/types.ts`.

### Session flow

1. **Login:** `useLoginMutation` → `startSession` saves the token in the **Keychain** and stores the user in Redux → the navigator switches to `MainTabs` automatically.
2. **App start:** `restoreSession` reads the token from the Keychain and calls `/auth/me`. A loader ("Opening BookNest…") shows until this finishes, so the Login screen never flashes.
3. **Logout:** clears the Keychain and Redux → back to `AuthStack`.

## State management: why Redux Toolkit + RTK Query

The app has two kinds of state, and each gets the right tool:

| Kind of state                                           | Example                                    | Tool                               | Saved where                                                      |
| ------------------------------------------------------- | ------------------------------------------ | ---------------------------------- | ---------------------------------------------------------------- |
| **Server data** (a copy of data that lives on a server) | search results, book details, author names | **RTK Query** cache                | memory only (refetched when needed)                              |
| **App data** (data the app owns)                        | logged-in user, favourites, theme choice   | **Redux slices**                   | favourites + theme → AsyncStorage; user → rebuilt from the token |
| **Secret**                                              | auth token                                 | **Keychain** (encrypted by the OS) | never in Redux persist or AsyncStorage                           |
| **Local UI state**                                      | text in the search box, focused field      | `useState` / react-hook-form       | not saved                                                        |

**Why this choice**

- **RTK Query removes hand-written loading code.** Each endpoint gives `isFetching`, `isError`, `refetch` and caching for free. That made the loading / error + **Retry** / empty states the same on every list.
- **Shared cache, fewer requests.** The Details screen and its header heart ask for the same book. RTK Query sends **one** request and both read the cached result.
- **Search-friendly features.** `skipToken` skips the request for 1-letter queries, and `currentData` stops old results from flashing under a new search.
- **One store for everything.** Favourites, the user and the theme live in the same Redux store as the API cache, with one set of DevTools and typed hooks (`useAppSelector`, `useAppDispatch`).
- **Safe persistence.** `persistReducer` wraps only the `favourites` and `theme` slices. The auth slice and API caches are **not** persisted, and the token stays in the Keychain. A test checks that the token never reaches AsyncStorage.

**Alternatives considered:** React Context alone would need hand-written caching and loading states. TanStack Query + Zustand would also work, but would mean two libraries for what Redux Toolkit already covers, and the assignment requires Redux Toolkit with RTK Query.

## Key decisions

The choices that shaped the code: what was decided, why, and what it costs.

### 1. RTK Query for API calls, thunks only for session work

**Decision.** Every request to Open Library and DummyJSON is an RTK Query endpoint (`booksApi.ts`, `authApi.ts`). Hand-written thunks (`createAsyncThunk`) are used in exactly one place: the session (`startSession`, `restoreSession`, `logout` in `authSlice.ts`).

**Why.** With thunks + `fetch`, every screen would need its own `isLoading` / `error` flags in a slice, plus code to avoid fetching the same book twice. RTK Query generates that from one endpoint definition: caching, de-duplicated requests, `refetch` for the **Retry** button, and `skipToken` to skip a request. The session is different. It isn't a copy of server data. It's a sequence of steps: read the Keychain → ask `/auth/me` → update Redux, and on logout delete the token and **clear the API cache** (`resetApiState`) so the next user sees nothing from the last one. A thunk fits that, and it still calls the RTK Query endpoint (`getMe.initiate`) instead of `fetch`.

**Trade-off.** Two async patterns to learn instead of one. RTK Query also hides some control: for example, `restoreSession` needs `subscribe: false` so the one-off `/auth/me` result doesn't stay in the cache.

### 2. Folders grouped by feature, not by file type

**Decision.** `src/features/auth`, `books`, `favourites`, `profile` each hold their own API, slice, components and screens. Only code used by several features lives outside (`components/`, `theme/`, `hooks/`, `navigation/`).

**Why.** A change to one feature, say favourites, touches one folder instead of `slices/`, `screens/`, `components/` and `api/` at once. It also makes ownership clear: `BookCard` is a books component, while `Button` is shared. The rule for putting something outside a feature is simple: more than one feature uses it. `Chip`, for example, is used by Smart search, the Details subjects and the Appearance setting.

**Trade-off.** Features still depend on each other: `BookCard` (books) shows the `FavouriteButton` (favourites). These links are allowed, but they mean the folders aren't fully independent. Selectors take only their own slice (`{ favourites }`, `{ theme }`), not the whole store type, so slices don't import the store and create import loops.

### 3. Debounce the text, but not the chips

**Decision.** In `HomeScreen`, only the **typed text** goes through `useDebounce(text, 400)`. The **subject chip** updates straight away. `buildSearchArgs(debouncedText, subject)` combines both into one Open Library query (`dragon subject:fantasy`), or returns `null` for text shorter than 2 characters, which becomes `skipToken` (no request).

**Why.** Typing produces many changes per second, and only the last one matters, so waiting for a 400 ms pause turns "d, du, dun, dune" into **one** request. A chip tap is one deliberate action, and delaying it would only feel slow. Combining both into a single query string means one endpoint and one cache entry per search, so going back to a recent search (within RTK Query's default 60 seconds) shows its results without a new request. `currentData` (instead of `data`) makes sure results from the _previous_ search never show while the new one loads.

**Trade-off.** Only one subject can be selected at a time (a design choice made during development: tapping a second chip replaces the first, and tapping the selected chip clears it). Searching several subjects at once isn't supported. 400 ms is a guess between "feels instant" and "too many requests", kept in one constant (`SEARCH_DEBOUNCE_MS`) so it's easy to tune.

### 4. Auth token in the Keychain, never in AsyncStorage

**Decision.** The login token is saved with **react-native-keychain** (`services/secureStorage.ts`). redux-persist on AsyncStorage saves only `favourites` and `theme`. The `auth` slice is not persisted at all.

**Why.** AsyncStorage writes plain, unencrypted files. That's fine for a list of favourite books, but not for a token that works like a password. The Keychain (iOS) and Keystore-backed storage (Android) are encrypted by the operating system. Instead of persisting the user, the app rebuilds it on start from the token (`restoreSession` → `/auth/me`), so the profile is always fresh. If the server rejects the token (for example a 401 when it has expired), it's deleted. If the phone is just offline, it's kept for next time.

**Trade-off.** Keychain is a native module: it needs a native rebuild, a Jest mock, and reading it is async, so the app shows "Opening BookNest…" for a moment on start. A test (`persist.test.ts`) checks that the token and username never end up in AsyncStorage, so a later change can't leak it by accident.

## How Smart search works

```
keystrokes:  d   du   dun   dune  ........ (pause 400 ms) → ONE request: "dune"
chip:        [Fantasy] + "dragon"  →  query "dragon subject:fantasy"
```

1. The search box updates on every keystroke, but **`useDebounce`** only passes the text on after **400 ms** without typing. Each new keystroke cancels the previous timer.
2. **`buildSearchArgs`** (`features/books/search.ts`) combines the text with the selected subject chip into one Open Library query. With only a chip selected, it lists that subject's most-read books.
3. Queries shorter than **2 characters** send no request. Instead the app shows a "Keep typing" hint.
4. No results → "No books match …" with a **Clear filters** button.

## Theming (light and dark)

- All colours, spacing and font sizes come from `src/theme`. There are no hard-coded colours in screens.
- `lightColors` and `darkColors` have the same keys (TypeScript checks this). Every text/background pair meets **WCAG AA (4.5:1)** in both themes, and a test checks it.
- `ThemeProvider` picks the theme from the saved choice (or the phone's setting for **System**). Components read it with `useTheme()` or `makeStyles()`, so the whole app, including the header, tab bar and status bar, switches instantly.

## Accessibility

- Every touch target is **at least 44 × 44 pt** (chips use `hitSlop` to reach it).
- Buttons, chips and the favourite heart have screen-reader labels and states (`selected`, `checked`, `disabled`, `busy`).
- The Appearance chips are a **radio group**, so a screen reader announces which option is checked.
- Form errors and status messages use live regions, so they are read out when they appear.

## Testing

```sh
npm test                               # all tests
npx jest __tests__/theme.test.tsx      # one file
npx jest -t "Keep typing"              # tests whose name matches
```

**18 test suites, 141 tests**, all passing. They cover:

- **Logic:** zod schemas, the favourites and theme slices, Open Library data mappers, search query building, `useDebounce` (with fake timers), colour contrast.
- **Storage:** redux-persist saves favourites and the theme choice and loads them back. The auth token never reaches AsyncStorage. The Keychain wrapper is tested too.
- **Screens:** Login/Register validation and flows, Home loading / error / empty states, one request per typing pause, Details, Favourites, navigation and the Appearance setting.

Native modules (Keychain, AsyncStorage, safe-area) use Jest mocks in `jest.setup.js`.

## Known limitations

- **Android only so far.** The iOS project exists but hasn't been built or tested.
- **Demo auth server.** DummyJSON doesn't save new accounts, so registered users can't log in later.
- **Open Library data varies.** Some books have missing covers (a placeholder is shown), unusual first-published years, or non-English titles.
- **Theme at launch.** If the saved theme differs from the phone's setting, the first moment of startup may show the phone's theme before the saved choice loads.
- In development builds, Redux Toolkit may show a warning that a check took longer than 32 ms. These checks are turned off in release builds.

## AI usage

AI assistance (Claude) was used during development. What was asked, what was produced, and what was changed or rejected is logged in **[AI_USAGE.md](AI_USAGE.md)**, as the assignment requires.

## Credits

- Book data and covers: [Open Library](https://openlibrary.org) (Internet Archive)
- Demo authentication: [DummyJSON](https://dummyjson.com)
- Icons: [Feather](https://feathericons.com)
