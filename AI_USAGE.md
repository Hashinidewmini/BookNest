# AI Usage Log

## Tools used

- **Claude Code (VS Code extension):** fixing build and emulator errors, setting up the project, writing the project rules file (CLAUDE.md), and explaining each step.

## Session log

### 2026-11-26 - Project setup and first Android run

- **What I asked Claude for:** Run the app on the Android emulator and fix the errors, then set up project rules (CLAUDE.md).
- **What Claude produced:** Fixed the `gradlew.bat` error (a shell setting) and the install error (cold-booted the emulator); deleted stray empty files.
- **What I changed, rejected or corrected, and why:** No changes this session
- **What I learned:** Native build errors can come from the computer or the emulator, not just from the app's code.

### 2026-11-26 - Code quality setup

- **What I asked Claude for:** Make TypeScript strict, set up ESLint and Prettier so `npm run lint` passes, add a `typecheck` script, create the feature folder structure, and explain each config file.
- **What Claude produced:** Extra strict TypeScript checks in `tsconfig.json`; ignore patterns and comments in `.eslintrc.js`; comments and `endOfLine: 'lf'` in `.prettierrc.js`; new `.prettierignore` and `.gitattributes`; `typecheck`, `format` and `format:check` scripts; empty `src/features/{auth,books,favourites,profile}` and `src/theme` folders. Typecheck, lint, format check and tests all pass.
- **What I changed, rejected or corrected, and why:** No changes this session
- **What I learned:** Prettier 2 doesn't read `.gitignore`, so it needs its own `.prettierignore`. Git doesn't save empty folders, so each folder needs a `.gitkeep` file.

### 2026-11-29 - Theme tokens and shared components

- **What I asked Claude for:** Plan and build `src/theme` (colours, spacing, radius, typography) and shared components in `src/components` (Button, TextField, Chip, Loader, ErrorState with Retry, EmptyState) using Feather icons, with every touchable at least 44pt. Check the current Feather install steps first.
- **What Claude produced:** Installed `@react-native-vector-icons/feather` (no Gradle changes needed: the package copies its font itself). Theme token files, an `Icon` wrapper with typed icon names, the six components, Jest mocks for the icon font, and component tests. Typecheck, lint and tests all pass.
- **What I changed, rejected or corrected, and why:** Claude wrote the tests with `react-test-renderer`, which is deprecated in React 19. I rejected it and asked Claude to switch to `@testing-library/react-native` (v14). The tests now find elements the way a user would (by role and label) and use `userEvent` to press and type. I also didn't like Claude's green primary colour and changed the palette to black and orange.
- **What I learned:** Old tutorials can be out of date. The vector-icons library is now split into one package per icon set. A deprecated library can still work today, but it's better not to build new code on it.

### 2026-11-29 - Navigation skeleton

- **What I asked Claude for:** Plan and build React Navigation: an AuthStack (Login, Register), MainTabs (Home, Favourites, Profile) and a HomeStack (Home → Details, where Details gets only `{ workId: string }`). All ParamList types in `src/navigation/types.ts`, placeholder screens, and the logged-in/logged-out flow switched by a boolean.
- **What Claude produced:** Installed React Navigation 7 (native stack, bottom tabs) and `react-native-screens`, and removed the unused template screen. Added `src/navigation` (types, theme, three navigators, a root navigator that shows one flow based on `isLoggedIn`), six placeholder screens in the feature folders, the `onCreate` fix in `MainActivity.kt`, a Jest safe-area mock, and navigation tests. Typecheck, lint and tests all pass.
- **What I changed, rejected or corrected, and why:** No changes this session
- **What I learned:** Showing only one flow at a time (auth or main tabs) means the user can't press "back" into the other flow. Typing every screen's params in one `types.ts` file lets TypeScript catch wrong navigation calls. React Navigation needs a small native fix (`onCreate` in `MainActivity.kt`), so not everything is JavaScript.

### 2026-12-01 - Redux store and RTK Query APIs

- **What I asked Claude for:** Plan and set up Redux Toolkit: `src/app/store.ts`, typed hooks in `src/app/hooks.ts`, and two RTK Query APIs: `authApi` (DummyJSON) and `booksApi` (Open Library). Explain the difference between a slice and an API.
- **What Claude produced:** Installed `@reduxjs/toolkit` and `react-redux` (no native code, so no rebuild). `authApi` with a `login` mutation, `booksApi` with a `searchBooks` query, a store with a `makeStore()` factory, `useAppDispatch`/`useAppSelector`, and the Redux `Provider` in `App.tsx`. Store tests mock `fetch` and check the request URLs. Also let Jest transform the Redux packages, and made the tests clean up RTK Query's timers. Typecheck, lint and tests all pass.
- **What I changed, rejected or corrected, and why:** No changes this session
- **What I learned:** A slice holds data the app owns (like who is logged in), while an RTK Query API holds a saved copy of server data. With an API I only describe each request, and RTK Query writes the fetching, loading and error states, and a hook for each request. A query runs on its own when a screen uses it; a mutation only runs when I call it. RTK Query leaves timers running, so tests must clean them up.

### 2026-12-01 - Login, Register and session restore

- **What I asked Claude for:** Plan and build Login and Register with react-hook-form and zod (clear error messages), DummyJSON login and register, the access token saved in Keychain (never AsyncStorage), the user restored on app start, the user's name on the Home header and Profile, and Logout that clears Keychain and Redux. Afterwards I asked whether API calls are kept separate from the UI, and asked for a list of commits to make.
- **What Claude produced:** Installed `react-hook-form`, `zod`, `@hookform/resolvers` and `react-native-keychain` (native, so the app was rebuilt). Added `secureStorage.ts`, `apiError.ts`, an `auth` slice with `startSession`, `restoreSession` (checks the token with `GET /auth/me`) and `logout` thunks, zod schemas, a reusable `FormTextField`, real Login/Register/Profile screens, an `AppNavigator` that shows a loader while restoring, and "Hi, <name>" in the Home header. Claude pointed out that DummyJSON doesn't really save new users, and I chose to show a success banner with a demo-login hint. Added a Keychain Jest mock and tests for schemas, storage, the slice and the screens (43 tests). Typecheck, lint and tests all pass. Claude checked the code and confirmed that only `authApi.ts`/`booksApi.ts` make requests, only `secureStorage.ts` uses Keychain, and screens only use hooks. It pointed out one grey area: `LoginScreen` does the login call and then saves the session. Claude also split the work into 7 Conventional Commits for me to run. Later Claude added a reusable `Avatar` component (initials in a round badge), a `display` text size in the theme, and Avatar tests (45 tests in total).
- **What I changed, rejected or corrected, and why:** Claude said the task was finished because all the tests passed, but when I ran the app on the emulator it showed an error. I reported it, and the cause was zod v4's export syntax (`export * as ... from`), which Metro couldn't bundle without a Babel plugin. Claude then added `@babel/plugin-transform-export-namespace-from` (the Babel 7 version) to `babel.config.js` and restarted Metro with `--reset-cache`. The app now opens on Login. I also didn't like the DummyJSON profile picture (a teal pattern that didn't match the app's theme), so I rejected it, and Claude replaced it with an orange initials avatar ("EJ") built from the theme colours.
- **What I learned:** The token goes in Keychain because it's encrypted. Redux is only memory, so the app rebuilds the user on start by sending the saved token to `/auth/me`. Thunks keep Keychain code out of the screens. In Jest, the native header title is only a prop, not visible text. Passing tests don't prove the app runs: Jest loads a package's older CommonJS files, but Metro loads its modern ESM files, so I must also check the app on the emulator.

### 2026-12-11 - Book list on Home (searchBooks, BookCard)

- **What I asked Claude for:** Plan and build a `searchBooks` endpoint (Open Library `search.json` with `fields` and `limit`) mapped to a clean `Book` type, a `BookCard` (cover from covers.openlibrary.org with a placeholder, title, author, year), and a default list on Home with loading, error-with-Retry and empty states.
- **What Claude produced:** A `Book` type with `toBook`, `getCoverUrl` and `formatAuthors` in `book.ts`. `searchBooks` now uses `transformResponse`, so screens only get `Book[]`. Added a `cover` size to the theme and a `BookCard` that shows a Feather `book` placeholder when there's no cover or the image fails to load. Home now shows "classics" (`subject:classics`) with `Loader`, `ErrorState` + Retry and `EmptyState`. Tapping a card opens Details with the work ID, so the "Open sample book" button is gone. I chose the classics list and tap-to-open when Claude asked. New tests for the mapper, BookCard and Home states; the navigation and auth tests now fake the book search. Typecheck, lint and tests (56) pass. Also checked on the emulator: covers load, and tapping a card opens Details.
- **What I changed, rejected or corrected, and why:** I had Claude change two things. (1) Author names: the card showed two names, and the second was often not an author (e.g. "Will Durant, 讀書新聞社", where the second is a publisher), and some names were in another script ("孙武 (Sun Tzu)"). Now it shows the first author plus "+N more", and uses the English name in brackets when there is one. (2) The default list: `subject:classics` gave odd books like *On top of spaghetti*, and some titles were not in English ("Die Verwandlung"). Now the list is sorted by most read (`sort=readinglog`) and uses the English edition's title (`lang=en`), so it shows 1984, Pride and Prejudice, Metamorphosis, Crime and Punishment. 62 tests pass, checked on the emulator.
- **What I learned:** `transformResponse` reshapes API data in one place, so screens never see Open Library's `snake_case` fields. When a new screen starts fetching data, older tests that render it also need a fake reply. Jest can time out on the first run after new files are added, because it has to compile them first. Tests with tidy fake data can't show problems in real API data. I had to look at the real app to see them.

### 2026-12-11 - Smart search (debounce + subject chips)

- **What I asked Claude for:** Plan and build the Smart search twist: a `useDebounce(value, delay)` hook (about 400 ms) so the API isn't called on every keystroke, subject filter chips (Fiction, Fantasy, Science, History, Romance, Biography) that combine with the text, a "No books match …" empty state with a Clear filters button, no request for queries shorter than 2 characters, and an explanation of debounce with a timeline.
- **What Claude produced:** A reusable `src/hooks/useDebounce.ts`. `src/features/books/search.ts` holds the chip list and `buildSearchArgs`, which turns text + subject into one Open Library query (e.g. `dragon subject:fantasy`) or `null` for 1 letter, plus the "No books match" wording. Home now has a search box and a row of chips above the results. It uses RTK Query's `skipToken` to skip short queries and `currentData` so old results never show under a new search. Empty state with **Clear filters**, and a "Keep typing" hint for 1 letter. I chose one chip at a time when Claude asked. New tests for the hook (fake timers), the query builder, and the screen (one request per pause, not one per letter). Typecheck, lint and tests (76) pass, and it was checked on the emulator.
- **What I changed, rejected or corrected, and why:** _(waiting for your answer)_
- **What I learned:** A debounce is just a timer that is cancelled and restarted on every keystroke. The `useEffect` cleanup does the cancelling. `skipToken` stops RTK Query from sending a request. `currentData` only holds results for the current search, while `data` keeps the last results.

### 2026-12-11 - Book details screen and favourite heart

- **What I asked Claude for:** Plan and build DetailsScreen: it gets only `workId`, calls a `getWork` endpoint (`/works/{workId}.json`), shows a large cover, title, description (string or object), subjects as chips and a favourite heart in the header, and handles loading, error and missing data.
- **What Claude produced:** A `getWork` endpoint and `toBookDetails` mapper (description as text or `{ value }`, skips `-1` covers, cleans subjects: no `series:` tags, no duplicates, at most 10). A `favourites` Redux slice with `toggleFavourite` (in memory only; I chose to add saving with redux-persist later). A shared `BookCover` component used by both BookCard (medium) and Details (large). The heart is set in HomeStack's `options` and reads the book from RTK Query's cache. A general 404 message in `apiError.ts`. New tests for the mapper, the slice, `getWork` and the Details screen (91 tests pass). Claude also put back the empty-state code from its backup, because commit 3 of Smart search hadn't been made.
- **What I changed, rejected or corrected, and why:** _(waiting for your answer)_
- **What I learned:** An API can send the same field in different shapes, so the mapper has to handle each one. RTK Query shares one cached request between two components that ask for the same data. Feather has no filled heart, so colour shows the favourite state.

## Corrections summary

- **2026-11-29:** Rejected Claude's choice of the deprecated `react-test-renderer` for component tests and had it switch to `@testing-library/react-native`. The new tests check what the user sees (roles, labels, disabled/selected state) instead of internal props.
- **2026-12-01:** Claude said Login/Register were finished because all 43 tests passed, but the app showed an error when I ran it on the emulator. The cause was zod v4's export syntax, which Metro couldn't bundle without a Babel plugin. Jest didn't catch it because it loads a different build of zod. Lesson: passing tests aren't enough, so I always check the real app too.
- **2026-12-11:** The first book list passed all its tests, but the real Open Library data showed wrong author names (publishers listed as authors, names in other scripts), odd books in the default list, and non-English titles. I had Claude show only the first author plus "+N more", sort the list by most read, and use English edition titles. The tests used tidy fake data, so only the running app showed these problems.
