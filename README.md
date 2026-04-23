# Fast Ride

Fast Ride is an Expo React Native ride-booking app inspired by the Ryde Uber Clone App Figma design. It includes onboarding, authentication, destination search, live map previews, driver selection, Stripe payment, and ride history.

## Features

- Onboarding flow with swipeable intro screens and Plus Jakarta Sans typography.
- Email/password sign up, email verification, sign in, Google OAuth, and secure token caching through Clerk.
- Auth-aware routing that sends signed-in users to the app and new users to onboarding.
- Home dashboard with current location, Google Places destination search, map preview, sign out, and recent rides.
- Ride flow with pickup/dropoff fields, route map, driver markers, estimated times, fares, and selectable driver cards.
- Stripe Payment Sheet integration for confirming and paying for rides.
- Ride persistence and history using Expo API routes backed by Neon Postgres.
- Bottom tab navigation for Home, Rides, Chat, and Profile.
- NativeWind/Tailwind styling with a design palette matching the Figma-inspired blue, green, neutral, and white UI.

## Tech Stack

- Expo SDK 54 with Expo Router
- React Native 0.81 and React 19
- TypeScript
- NativeWind and Tailwind CSS
- Clerk for authentication
- Neon serverless Postgres for app data
- Stripe React Native for payments
- Google Places, Google Directions, and React Native Maps for location and routes
- Geoapify static maps for ride history cards
- Zustand for client-side location and driver state

## Project Structure

```text
app/
  (auth)/              Onboarding, sign in, and sign up screens
  (root)/              Authenticated ride-booking screens
  (root)/(tabs)/       Home, rides, chat, and profile tab screens
  (api)/               Expo API routes for users, drivers, rides, and Stripe
components/            Shared UI, map, payment, card, and form components
constants/             Image/icon exports and onboarding content
lib/                   Fetch helpers, map helpers, and formatting utilities
store/                 Zustand stores for location and driver selection
types/                 Shared TypeScript declarations
assets/                Fonts, icons, app images, splash, and onboarding artwork
```

## Getting Started

### Prerequisites

- Node.js
- npm
- Expo CLI or `npx expo`
- iOS Simulator, Android Emulator, or a development build-capable device
- Accounts/API keys for Clerk, Google Maps Platform, Geoapify, Stripe, and Neon

### Installation

```bash
npm install
```

Create a `.env` file in the project root:

```bash
EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=
EXPO_PUBLIC_GOOGLE_API_KEY=
EXPO_PUBLIC_GEOAPIFY_API_KEY=
EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY=
STRIPE_SECRET_KEY=
DATABASE_URL=
```

Start the development server:

```bash
npm run start
```

Run on a specific platform:

```bash
npm run ios
npm run android
npm run web
```

## Environment Variables

| Variable                             | Purpose                                                          |
| ------------------------------------ | ---------------------------------------------------------------- |
| `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY`  | Clerk client key used by `ClerkProvider`.                        |
| `EXPO_PUBLIC_GOOGLE_API_KEY`         | Google Places autocomplete, directions, and map route rendering. |
| `EXPO_PUBLIC_GEOAPIFY_API_KEY`       | Static map images shown in ride history cards.                   |
| `EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe Payment Sheet client initialization.                      |
| `STRIPE_SECRET_KEY`                  | Server-side Stripe customer and payment intent operations.       |
| `DATABASE_URL`                       | Neon Postgres connection string for users, drivers, and rides.   |

## Available Scripts

| Script            | Description                        |
| ----------------- | ---------------------------------- |
| `npm run start`   | Start the Expo development server. |
| `npm run ios`     | Build and run the iOS app.         |
| `npm run android` | Build and run the Android app.     |
| `npm run web`     | Start the web build with Metro.    |
| `npm run lint`    | Run Expo lint checks.              |

## Data Model Notes

The API routes expect existing Neon tables for:

- `users`: stores app users created after Clerk sign-up verification.
- `drivers`: stores driver profiles, ratings, vehicle images, and seat counts.
- `rides`: stores completed bookings, route coordinates, fare, payment status, driver ID, and Clerk user ID.

Driver data is loaded from `/(api)/driver`, converted into nearby map markers, then enriched with estimated pickup/trip times and fare calculations.

## Main User Flow

1. User opens the app and is routed based on Clerk auth state.
2. New users complete onboarding, create an account, and verify their email.
3. The home screen requests foreground location permission and stores the pickup address.
4. User searches for a destination with Google Places.
5. The app displays a route map and available drivers.
6. User selects a driver and reviews fare, pickup time, seats, pickup, and destination.
7. Stripe Payment Sheet confirms payment.
8. A paid ride is inserted into the database and appears in recent/all rides.
