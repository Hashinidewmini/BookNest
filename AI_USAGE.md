# AI Usage Log

## Tools used

- **Claude Code (VS Code extension):** planning and writing code, fixing build and emulator errors, writing tests, and explaining each step.

## What I used AI for

- **Project setup:** running the app on the Android emulator, fixing build and emulator errors, and writing the project rules file (CLAUDE.md).
- **Code quality:** strict TypeScript, ESLint and Prettier, a `typecheck` script, and the feature folder structure.
- **Theme and shared components:** theme tokens (colours, spacing, typography) and shared components (Button, TextField, Chip, Loader, ErrorState with Retry, EmptyState) with Feather icons.
- **Navigation:** AuthStack, MainTabs and HomeStack with typed screen params.
- **Redux:** the store, typed hooks, and the RTK Query APIs for DummyJSON (auth) and Open Library (books).
- **Login and Register:** forms with react-hook-form and zod, the token saved in Keychain, session restore on app start, and logout.
- **Book list:** the Open Library search endpoint, a clean `Book` type, BookCard, and loading / error / empty states on Home.
- **Smart search:** the `useDebounce` hook, subject filter chips, and building one search query from text + chip.
- **Book details:** the Details screen and the favourite heart.
- **Favourites:** saving favourites with redux-persist and a Favourites tab.
- **Unit tests:** tests for the zod schemas, the favourites slice and `useDebounce`.
- **Light and dark theme:** dark palette, theme switching, and an Appearance setting on Profile that is remembered.
- **README:** setup steps, screenshots, architecture overview and a "Key decisions" section written by Claude.
- **Explanations:** Claude explained every change in simple English, because I'm learning React Native.

## Corrections and changes

### 1. Rejected a deprecated testing library

- **What Claude did:** wrote the component tests with `react-test-renderer`.
- **What I changed:** I rejected it and had Claude switch to `@testing-library/react-native`.
- **Why:** `react-test-renderer` is deprecated in React 19, so new code shouldn't depend on it. The new tests also find elements the way a user does (by role and label) instead of checking internal props.

### 2. Changed the colour palette

- **What Claude did:** used a green primary colour.
- **What I changed:** I changed the palette to black and orange.
- **Why:** I didn't like the green.

### 3. "Finished" code that didn't run (strongest example)

- **What Claude did:** said Login and Register were finished because all 43 tests passed.
- **What I changed:** I ran the app on the emulator and it showed an error, so I reported it. The cause was zod v4's export syntax, which Metro couldn't bundle without a Babel plugin. Claude added `@babel/plugin-transform-export-namespace-from` and the app opened.
- **Why:** passing tests didn't prove the app works. Jest loads a different build of zod than the app does, so only the real app showed the problem. Since then I always check the app on the emulator, not just the tests.

### 4. Replaced the profile picture

- **What Claude did:** showed the profile picture from DummyJSON.
- **What I changed:** I rejected it, and Claude replaced it with an orange avatar showing the user's initials ("EJ").
- **Why:** the DummyJSON picture (a teal pattern) didn't match the app's theme.

### 5. Fixed author names and the default book list

- **What Claude did:** showed two author names per book, and a default list of `subject:classics`.
- **What I changed:** I had Claude (1) show only the first author plus "+N more", using the English name when there is one, and (2) sort the default list by most read and use English edition titles.
- **Why:** with real Open Library data, the second "author" was often a publisher (e.g. "Will Durant, 讀書新聞社"), some names were in another script, the classics list had odd books (_On top of spaghetti_), and some titles weren't in English ("Die Verwandlung"). The tests used tidy fake data, so only the running app showed these problems.

### 6. Rejected passwords made only of spaces

- **What Claude did:** its password rule accepted a password of only spaces (e.g. 6 spaces) on both Login and Register.
- **What I changed:** I had Claude reject only-spaces passwords with "Password is required", without trimming the password. Claude wrote tests first that showed the bug (3 failed), then fixed `schemas.ts` with a `.refine` check, and the tests passed.
- **Why:** a password of only spaces shouldn't be allowed. I chose not to trim passwords, so spaces inside a real password (e.g. " my secret ") still work exactly as typed.
