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
- **What I changed, rejected or corrected, and why:** _Waiting for my answer_
- **What I learned:** Showing only one flow at a time (auth or main tabs) means the user can't press "back" into the other flow. Typing every screen's params in one `types.ts` file lets TypeScript catch wrong navigation calls. React Navigation needs a small native fix (`onCreate` in `MainActivity.kt`), so not everything is JavaScript.

### 2026-12-01 - Redux store and RTK Query APIs

- **What I asked Claude for:** Plan and set up Redux Toolkit: `src/app/store.ts`, typed hooks in `src/app/hooks.ts`, and two RTK Query APIs: `authApi` (DummyJSON) and `booksApi` (Open Library). Explain the difference between a slice and an API.
- **What Claude produced:** Installed `@reduxjs/toolkit` and `react-redux` (no native code, so no rebuild). `authApi` with a `login` mutation, `booksApi` with a `searchBooks` query, a store with a `makeStore()` factory, `useAppDispatch`/`useAppSelector`, and the Redux `Provider` in `App.tsx`. Store tests mock `fetch` and check the request URLs. Also let Jest transform the Redux packages, and made the tests clean up RTK Query's timers. Typecheck, lint and tests all pass.
- **What I changed, rejected or corrected, and why:** No changes this session
- **What I learned:** A slice holds data the app owns (like who is logged in), while an RTK Query API holds a saved copy of server data. With an API I only describe each request, and RTK Query writes the fetching, loading and error states, and a hook for each request. A query runs on its own when a screen uses it; a mutation only runs when I call it. RTK Query leaves timers running, so tests must clean them up.

## Corrections summary

- **2026-11-29:** Rejected Claude's choice of the deprecated `react-test-renderer` for component tests and had it switch to `@testing-library/react-native`. The new tests check what the user sees (roles, labels, disabled/selected state) instead of internal props.
