# Legacy Calendar

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)"  srcset="docs/brand/calendar-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="docs/brand/calendar-light.svg">
    <img alt="Legacy Calendar" src="docs/brand/calendar-dark.svg" width="96">
  </picture>
</p>

Legacy Calendar is a full-stack event planning and coordination platform built as a monorepo with a Vue 3 frontend and a NestJS backend. It combines a calendar-centric planning experience with event detail views, invitations, attendance tracking, chat, notifications, ride assignments, weather, maps, and admin tools.

The project is designed around a real-time, mobile-friendly workflow: users can manage their own schedule, inspect upcoming events, join or leave attendance, chat inside event rooms, receive push notifications, and upload media or profile pictures. Administrators get user management and impersonation tools for support and moderation.

## Project Structure

```text
.
├── src
│   ├── backend   # NestJS API, WebSocket gateway, Prisma data layer, uploads, notifications
│   └── frontend  # Vue 3 app, calendar UI, event views, chat, profile, admin dashboard
└── README.md
```

## Tech Stack

### Backend

- Node.js
- NestJS 11
- Prisma 7 with PostgreSQL
- Socket.IO for event chat and live updates
- Legacy Auth OIDC access tokens verified against the issuer and its JWKS. Calendar requires a `calendar` audience and `calendar.read`. HTTP and chat mutations also require `calendar.write`. Local Calendar roles are checked separately.
- Scalar for interactive API documentation (generated from the OpenAPI schema)
- Firebase Admin for push notifications
- Multer-based file uploads
- Compression middleware

### Frontend

- Vue 3
- Vite
- TypeScript
- Pinia
- Vue Router
- PrimeVue
- Tailwind CSS 4
- Socket.IO client
- Firebase Cloud Messaging
- MapLibre GL
- Open-Meteo
- IndexedDB caching via `idb-keyval`
- PWA support

## What The App Does

### Calendar and Events

- Month-based calendar view with swipe navigation on mobile and sideways trackpad/wheel scrolling on desktop
- Create, edit, inspect, and delete events
- Event participation flow with invite statuses
- Ride assignment support for passengers and drivers
- Shared event deep links that open directly inside the calendar experience
- Per-user ICS subscription feed so events can be followed in Google Calendar or any other calendar app, without OAuth

### Upcoming View

- A focused list of near-future events
- Weather badges and event cards for quick scanning
- Quick access to the next event and later events

### Event Detail Experience

- Rich event view dialog
- Event participants table
- Transport and ride assignment sections
- Event location map preview
- Weather forecast and hourly breakdowns
- In-event chat with live typing, reactions, pinning, editing, and deletion

### User and Admin Features

- User profile with a "Manage profile" link to Legacy Auth (name, picture, password and passkeys)
- Local notification preference toggles
- Cache clearing for locally stored weather and geolocation data
- Admin user management
- Admin impersonation for support workflows

## Backend Architecture

The backend is organized by domain and keeps controllers, services, and repositories separated.

- `auth` verifies Legacy Auth access tokens and provides auth guards
- `users` handles user CRUD and profile picture management
- `events` handles calendar events, participation, invitations, and ride assignments
- `chat` handles message history, media uploads, reactions, pinning, editing, and Socket.IO realtime delivery
- `notifications` handles Firebase Cloud Messaging subscriptions and sends
- `uploads` serves uploaded files from disk and falls back to a remote uploads origin when configured
- `prisma` wraps the Prisma client and PostgreSQL adapter

### Data Model

The Prisma schema models:

- users
- events
- attendance and invite status
- ride assignments
- chat messages
- chat reactions
- FCM tokens

That schema supports both the calendar workflow and the collaboration features around each event.

## Frontend Architecture

The frontend is a Vue 3 SPA with route-level code splitting and store-driven state.

- `src/router/router.ts` defines auth-aware routes and admin access checks
- `src/stores/session.ts` manages the current session
- `src/stores/events.ts` manages calendar and upcoming event data
- `src/stores/users.ts` supports the admin user management screen
- `src/components` contains reusable UI building blocks
- `src/composables` contains feature logic such as calendar behavior, sharing, geocoding, weather, and chat
- `src/theme/preset.ts` defines the shared PrimeVue theme, and `src/theme/themes.ts` registers the selectable OLED and Catppuccin themes

## Design Choices

### Dark, High-Contrast UI

The UI intentionally leans into a dark OLED-style presentation. The app uses a custom PrimeVue theme, rounded surfaces, subtle borders, and strong contrast to keep dense calendar and chat workflows readable.

### Component-Driven Layout

The frontend breaks large features into focused pieces:

- reusable calendar cells and dialogs
- isolated event view sections
- separate chat, weather, map, and participant components
- small composables for feature logic instead of large monolithic views

This keeps the UI easier to extend without turning the view files into everything-at-once screens.

### Real-Time First

Chat is implemented with Socket.IO rather than polling so new messages, reactions, pins, edits, and typing indicators update immediately. The backend gateway also validates access to event rooms before a socket can join.

### Progressive Enhancement

The app includes PWA support, foreground and background push notifications, local preference storage, and cached weather/geolocation data. That makes the experience faster and more resilient after the initial load.

### Media and Map Support

Event detail views support richer coordination with map previews, location context, and media uploads for both profile pictures and chat attachments.

### Security and Access Control

The backend uses JWT-based authentication, route guards, role checks, and impersonation headers for admin workflows. The frontend mirrors this with route metadata and navigation guards.

Users can also create personal API tokens for long-lived programmatic access. Tokens use an `X-API-Token` header, carry either `read` or `write` scope, and are managed from the profile view. Only a SHA-256 hash is stored, and the plaintext value is shown once when the token is created or rotated.

## Getting Started

This repository is organized as two separate applications under `src/`, so install and run them from the relevant subdirectory.

### Prerequisites

- Node.js 20+ recommended
- npm
- PostgreSQL database
- Firebase project credentials for push notifications and the client app

### Backend Setup

```bash
cd src/backend
npm install
```

Create a `.env` file in `src/backend` using the example below:

```bash
DATABASE_URL=postgresql://user:password@host/database
LOG_LEVEL=trace
```

Then run Prisma and start the API:

```bash
npm run generate
npm run migrate
npm run dev
```

The backend listens on port `3000` by default. Swagger is available at:

```text
http://localhost:3000/api
```

### Frontend Setup

```bash
cd src/frontend
npm install
```

Create a `.env` file in `src/frontend` with the client and Firebase settings expected by the app:

```bash
VITE_API_URL=http://localhost:3000
VITE_UPLOADS_URL=http://localhost:3000
VITE_WS_URL=http://localhost:3000
VITE_AUTH_URL=https://auth.legacy-group.tech
VITE_OIDC_CLIENT_ID=calendar-spa
VITE_LOG_LEVEL=trace
VITE_FIREBASE_API_KEY=your-value
VITE_FIREBASE_AUTH_DOMAIN=your-value
VITE_FIREBASE_PROJECT_ID=your-value
VITE_FIREBASE_STORAGE_BUCKET=your-value
VITE_FIREBASE_MESSAGING_SENDER_ID=your-value
VITE_FIREBASE_APP_ID=your-value
VITE_FIREBASE_MEASUREMENT_ID=your-value
VITE_FIREBASE_VAPID_KEY=your-value
VITE_GOOGLE_MAPS_EMBED_API_KEY=your-value
VITE_MAPBOX_ACCESS_TOKEN=your-public-mapbox-token
VITE_BRANDFETCH_CLIENT_ID=your-brandfetch-client-id
VITE_PRIMEUI_LICENSE=your-primeui-license
```

Then start the client:

```bash
npm run dev
```

#### Mapbox token

The event form searches places and addresses in the browser through the [Mapbox Search Box API](https://docs.mapbox.com/api/search/search-box/)
using `VITE_MAPBOX_ACCESS_TOKEN`. The same token resolves legacy/free-text event locations for weather forecasts through
the [Mapbox Geocoding API v6](https://docs.mapbox.com/api/search/geocoding/), so both location search and weather
geocoding use Mapbox. We call the REST APIs directly instead of adding the `@mapbox/search-js` SDK because the app only
needs Search Box `/suggest` + `/retrieve` and Geocoding `/forward`; the SDK's UI and map integrations would be unused
weight.

Use a **public** token (`pk.*`), never a secret token: Vite inlines it into the client bundle. Neither the Search Box nor
the Geocoding API requires token scopes, so create a public token with no scopes and add URL restrictions for the
frontend origins (for example `https://calendar.legacy-group.tech` and `http://localhost:5173`). Without a token,
location search and weather geocoding are unavailable, so events can only be saved without a location and legacy
free-text locations cannot be used to fetch weather forecasts.

## Common Scripts

### Backend

- `bun run dev` - run the NestJS app with Bun
- `bun run start:dev` - run in watch mode
- `bun run build` - bundle the app with `bun build.js`
- `bun run start` - run `src/main.ts`
- `bun run generate` - generate Prisma client
- `bun run migrate` - run Prisma migrations in development
- `bun run lint` - lint backend TypeScript
- `bun run format` - format backend TypeScript
- `bun test` - run the backend integration test suite against in-process PGlite

### Frontend

- `npm run dev` - start the Vite dev server
- `npm run build` - type-check and build for production
- `npm run preview` - preview the production build
- `npm run lint` - lint the frontend source
- `npm run format` - format frontend source
- `npm run format:check` - verify formatting without writing changes

## Deployment Notes

- The backend is set up to run from a compiled `dist/main.js` entrypoint in production.
- Uploaded files are served from the local `uploads` directory, with optional fallback to a remote uploads origin.
- The provided backend `docker-compose.yaml` is configured for a containerized deployment that mounts `.env`, `firebase.json`, `uploads`, and `secrets` into the container.
- The image exposes port `3000` and defines a `HEALTHCHECK` against `/health`, so Coolify can gate a deployment on actual readiness.

## API Documentation

Interactive Scalar documentation is available at `http://localhost:3000/api`, and the frontend renders the same OpenAPI document at `/docs`.

The OpenAPI document is tagged for:

- authentication
- users
- events
- invites
- notifications
- user groups
- API tokens
- calendar feed

That documentation is generated from the NestJS controllers and DTOs, so it stays close to the actual request and response shapes.

### Authentication

Session requests use the JWT returned by the login endpoints:

```http
Authorization: Bearer <session-token>
```

Programmatic clients can instead send a personal API token:

```http
X-API-Token: legacy-calendar-01a15968-64aa-707d-8904-a6a408611289
```

API tokens behave like a session token, except they do not rotate periodically. Each token has exactly one scope:

- `read` - allows `GET`, `HEAD`, and `OPTIONS` requests, plus `POST /auth/profile`
- `write` - allows every request the owning user is authorized to make

`GET /api-tokens`, `POST /api-tokens`, `POST /api-tokens/:id/rotate`, and `DELETE /api-tokens/:id` require a real session token; API tokens are rejected there so a leaked token cannot mint or escalate credentials. Tokens are listed with metadata only, capped at 25 per user, and keep a `lastUsedAt` timestamp. Creating or rotating a token returns the plaintext value exactly once, so store it immediately.

### Socket.IO

The chat gateway accepts API tokens during the handshake through `auth.apiToken`, the `X-API-Token` header, or `auth.token` when the value starts with `legacy-calendar-`. Read-only tokens may join rooms and receive events but cannot send chat mutations.


## Notes On The Calendar Feed

A user can create a secret ICS link from the Profile page and paste it into Google Calendar under **Other calendars → Add by URL**. The link is a bearer credential (calendar clients cannot send an `Authorization` header), so only its SHA-256 hash is stored; rotating or revoking it invalidates the old URL immediately. The feed includes every event the user can see — public ones plus events they host, co-host or participate in — with no date limit, so past and future events both appear. Entries use stable UIDs and the document supports `ETag`/`304` responses so repeated polls stay cheap.

Subscribers only ever receive a read-only snapshot: Google refreshes on its own schedule, edits can take hours to appear, and changes made in Google are not written back. Private events are readable by anyone who has the link, so it should be treated like a password.

## Notes On Notifications

Push notifications rely on Firebase Admin credentials at the backend root:

- if `firebase.json` exists, the server initializes Firebase Admin on startup
- if it is missing, notification delivery is skipped gracefully

The frontend registers for notifications through Firebase Messaging and stores local notification preferences on the device.

## Notes On Storage

- Profile images and chat media are stored under `uploads/`
- The backend can redirect file requests to a remote uploads origin
- The frontend caches some weather and geolocation data locally for smoother repeat visits
