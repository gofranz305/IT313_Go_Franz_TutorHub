# TutorHub

A React Native (Expo) campus peer tutoring app where students sign in, browse and search tutoring sessions, book seats with schedule conflict detection, check in within 200 meters of the tutoring room, set local reminders, and manage their profile.

## Screenshots

| Login | Create Account | Sessions | Session Details | Profile (Dark Mode) |
| --- | --- | --- | --- | --- |
| ![Login](docs/screenshots/login.jpg) | ![Create Account](docs/screenshots/register.jpg) | ![Sessions](docs/screenshots/sessions.jpg) | ![Session Details](docs/screenshots/details.jpg) | ![Profile Dark Mode](docs/screenshots/profile-dark.jpg) |

## Features

- **Account authentication**: Register, log in, and log out with email and password validation, friendly error messages, and session restoration across app restarts.
- **Browse, search, and filter sessions**: View weekly tutoring sessions with colored subject initials, search case-insensitively by subject or tutor, filter by category chips (`All`, `Programming`, `Math`, `Science`, `Languages`, `Business`), and clear active filters with one tap.
- **Book sessions with validation**: Open a modal booking form that validates a 10-digit Student ID and a 5+ character topic on submit, prevents duplicate bookings, and stays clear of the on-screen keyboard.
- **Schedule conflict detection (F21)**: Automatically checks overlapping day and time ranges against already-booked sessions (touching boundaries such as `13:00–14:30` and `14:30–16:00` do not conflict), shows a `Conflict` label on the sessions list, and warns on the booking form with a **Book anyway** action.
- **My Bookings & tab badge**: Displays only the signed-in student's bookings (enforced by Supabase Row Level Security) and keeps a live count badge on the Bookings tab.
- **On-site check-in (F14)**: Uses device GPS and a tested Haversine `distanceM` utility to verify the student is within 200 meters of the tutoring room before marking `checked_in = true`.
- **Local session reminders (F15)**: Requests notification permission on demand and schedules a local reminder naming the subject and room; tapping again cancels it.
- **Profile photo & Dark mode (F13, F22)**: Pick a square-cropped photo from the library or camera (permissions requested only when tapped, handling denied and blocked states), persist it across restarts, and switch between Light and Dark themes.

## Tools Used

- **Expo (TypeScript, strict mode)**: Project runtime, asset bundling, and native module configuration.
- **React Navigation 7 (`@react-navigation/native-stack`, `@react-navigation/bottom-tabs`)**: Native stack and bottom-tab navigation with typed `ParamList`s.
- **TanStack Query (`@tanstack/react-query`)**: Server-state caching, loading/error/refresh handling, and optimistic cache invalidation on mutations.
- **Zustand + AsyncStorage**: Lightweight client state with `tutorhub:filter:v1` and `tutorhub:profile:v1` persistence keys.
- **Supabase (`@supabase/supabase-js`)**: PostgreSQL database, Row Level Security (`bookings`), and email/password authentication.
- **Expo Device APIs (`expo-image-picker`, `expo-location`, `expo-notifications`)**: On-demand profile photo selection/capture, GPS check-in distance verification, and local reminders.
- **Jest (`jest-expo`) & React Native Testing Library**: Unit, component, and mocked-service screen tests.
- **EAS Build (`eas.json`)**: Cloud Android preview APK and production builds.

## Navigation Structure & Route Params

This app uses **React Navigation 7**:

- `RootNavigator`: Renders `SplashScreen` while auth session and persisted stores load, then automatically switches between `AuthStack` (signed out) and `AppStack` (signed in).
- `AuthStack`: `Login` (`undefined`), `Register` (`undefined`).
- `AppStack`:
  - `MainTabs` (`AppTabs`): `SessionsTab`, `MyBookingsTab` (live count badge, hidden at zero), `ProfileTab`.
  - `SessionDetails`: `{ sessionId: number }` (header title dynamically set to `session.subject`).
  - `BookSession` (modal presentation): `{ sessionId: number }`.

## State Architecture

- **Server state (TanStack Query)**: `sessions` (`['sessions']`) and `bookings` (`['bookings', userId]`) live in TanStack Query because they come from Supabase, need loading/error/pull-to-refresh states, and automatically stay synchronized via `invalidateQueries({ queryKey: ['bookings'] })` after booking, check-in, or cancellation.
- **Client & persisted UI state (Zustand)**: `useFilterStore` (`query`, `category`) and `useProfileStore` (`photoUri`, `reminders`) live in Zustand with AsyncStorage persistence (`tutorhub:filter:v1`, `tutorhub:profile:v1`) and are subscribed via selectors so components only re-render on slices they use.
- **Auth state (`AuthContext`)**: `session` and `loading` live in React Context with a guarded `useAuth()` hook so the root navigator switches stacks declaratively.
- **Theme state (`ThemeContext`)**: `mode`, `isDark`, `colors`, and `toggleTheme` live in `ThemeContext` (persisted to `tutorhub:theme:v1`) so every screen and navigator responds to the Dark Mode switch on the Profile tab.

## Innovation: Conflict Check & Dark Mode

- **Conflict Check (`src/utils/hasConflict.ts`)**: `hasConflict(candidate, bookedSessions)` returns the first booked session on the same `day` where `candidateStart < bookedEnd && candidateEnd > bookedStart`, or `null`. Touching intervals (`13:00–14:30` and `14:30–16:00`) do not conflict.
- **Own Enhancement — Dark Mode (`src/context/ThemeContext.tsx`)**: Added a `ThemeProvider` and `useTheme` hook with persisted light/dark color palettes and a **Dark mode** `Switch` on the Profile tab that themes screens, cards, inputs, headers, and bottom tabs.

## How to Run

1. **Set up Supabase**:
   - Create a free project on [Supabase](https://supabase.com).
   - Open the SQL Editor and run the entire contents of [`supabase/schema.sql`](./supabase/schema.sql) (tables, RLS policies, and 8 starter sessions).
   - *(Optional)* Adjust `lat` and `lng` in the starter rows to your campus coordinates to test the 200 m check-in.

2. **Install & configure environment**:
   ```bash
   npm install
   cp .env.example .env
   ```
   Fill in `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` in `.env` (never commit `.env` or any `service_role` key).

3. **Start the app**:
   ```bash
   npx expo start
   ```
   Register a new student account (or sign in with your test demo account, e.g. `student1@ustp.edu.ph`) inside the app.

## Running Tests & Type Check

```bash
npx tsc --noEmit
npm test
```

## Debugging Story

- **Reproduce**: Running `npm test` after writing `SessionCard.test.tsx` and `SessionsScreen.test.tsx` failed with `` `render` function has not been called `` in `SessionCard.test.tsx` and a 5000 ms timeout plus a Jest open-handle warning in `SessionsScreen.test.tsx`.
- **Locate**: Checked `node_modules/@testing-library/react-native/dist/render.d.ts` and `dist/events/fire-event.d.ts` and found that RNTL v14 makes `render` and `fireEvent.press` asynchronous (returning Promises). Additionally, TanStack Query's default 5-minute `gcTime` timer remained active after `SessionsScreen.test.tsx` finished.
- **Explain**: Calling `render(...)` without `await` meant React had not committed the tree before `screen.getByText(...)` ran, and uncollected QueryClient garbage-collection timers kept the Jest worker alive.
- **Fix**: Updated `SessionCard.test.tsx` and `SessionsScreen.test.tsx` to `await render(...)` and `await fireEvent.press(...)`, and configured the test `QueryClient` with `gcTime: 0` plus `client.clear()` in `afterEach`. All 5 test suites (13 tests) now pass cleanly without warnings.

## Preview Build

- EAS profile: `preview` (Android APK in `eas.json`)
- Android package: `com.go.tutorhub`
- Build link: https://expo.dev/accounts/gofranz305/projects/tutorhub/builds/e84ed8a2-a929-4028-a2ba-123d712016d2

![Installed TutorHub App Icon](docs/screenshots/installed-app.jpg)
