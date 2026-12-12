# HabitTrail

HabitTrail is a small daily habit tracker for people who want to keep a few everyday promises visible and build consistency one day at a time.

## Scope and time-box

The project is deliberately scoped to a complete two-day assessment build: authentication, daily habit CRUD, check-ins, streaks, a focused dashboard, and backend tests. The goal is a finished and explainable core rather than a broad feature set.

## Features

- Register and sign in with a name, email, and password; signed JWT sessions are restored on refresh.
- Create, list, edit, and delete daily habits. Habit deletion also removes its check-in records.
- Check in for today and undo a check-in. Duplicate daily check-ins are rejected by a MongoDB unique index.
- View today's completion progress, current streak, and longest streak for each habit.
- Use a responsive dashboard with loading/empty states, optimistic check-ins with rollback, toast errors, and a delete confirmation.
- Validate inputs, check resource ownership on every private query, and return consistent JSON errors.

## Technology and architecture

- **MongoDB + Mongoose** for persistence and indexes
- **Express + Node.js** for the JSON API
- **React + Vite + Tailwind CSS** for the client
- JWT authentication, bcrypt password hashing, Helmet, CORS, Vitest, Supertest, and mongodb-memory-server

```text
React (Vite + Tailwind) ──JSON──► Express API ──Mongoose──► MongoDB
                                  routes
                                    ↓
                           auth / validation middleware
                                    ↓
                               controllers
                                    ↓
                       streak utility + Mongoose models
                                    ↓
                         central error handler
```

The API is in `server/src` (`config`, `models`, `routes`, `controllers`, `middleware`, and `utils`). The React client is in `client/src` (`api`, `context`, `pages`, and `components`). The streak utility takes the date being evaluated as an argument, so its date behavior is deterministic and can be tested without a database.

### Data and date rules

- `User`: display name, normalized unique email, and a `passwordHash` excluded from ordinary queries.
- `Habit`: owner, 1–60 character name, and optional description up to 200 characters.
- `HabitLog`: habit, owner, and a `YYYY-MM-DD` date string, protected by a unique `{ habit, date }` index.
- Dates and streak boundaries use **Asia/Kolkata**. Streaks are derived from log dates when habits are read, so stored counters cannot become stale.

### API routes

| Method | Route | Purpose |
|---|---|---|
| `POST` | `/api/auth/register` | Create an account and return a JWT |
| `POST` | `/api/auth/login` | Sign in and return a JWT |
| `GET` | `/api/auth/me` | Restore the current user |
| `GET` | `/api/habits` | List owned habits with `doneToday`, `currentStreak`, and `longestStreak` |
| `POST` | `/api/habits` | Create a habit |
| `PUT` | `/api/habits/:id` | Edit an owned habit |
| `DELETE` | `/api/habits/:id` | Delete an owned habit and its logs |
| `POST` | `/api/habits/:id/logs` | Check in for today |
| `DELETE` | `/api/habits/:id/logs/:date` | Undo a check-in |
| `GET` | `/api/health` | Check API availability |

Responses use `{ "success": true, "data": ... }` or `{ "success": false, "message": "...", "errors": [] }`. Private habit queries include the authenticated user ID; another user's habit is reported as 404.

## Setup and run

Requirements: Node.js 22.12+ (use Node 22.12+, 24.x, or 26+) and a MongoDB instance (local MongoDB or MongoDB Atlas).

1. Install dependencies from the repository root:

   ```bash
   npm run install:all
   ```

2. Copy `server/.env.example` to `server/.env`. Set `MONGODB_URI` to your local or Atlas connection string and replace `JWT_SECRET` with a long random secret. **Never commit a real MongoDB URI or secret.**

3. Start the API and client together:

   ```bash
   npm run dev
   ```

4. Open [http://localhost:5173](http://localhost:5173). The API listens on [http://localhost:5000](http://localhost:5000), and its health endpoint is [http://localhost:5000/api/health](http://localhost:5000/api/health).

To run either part separately, use `npm run dev --prefix server` or `npm run dev --prefix client`. The client defaults to `http://localhost:5000/api`; set `VITE_API_URL` in `client/.env.local` to use a different API origin.

## Test and build

```bash
npm test                  # streak unit tests + API integration tests
npm run build             # production client build
```

The API integration suite starts an isolated MongoDB with `mongodb-memory-server`; it does not use the `MONGODB_URI` in your `.env`. The first run may download a MongoDB test binary.

## Short demo

1. Register a new account and land on the empty dashboard.
2. Add a habit such as “Read for 20 minutes”; it appears in today's list.
3. Check it off. The progress bar updates immediately, and the card shows the current and longest streak.
4. Undo the check-in to see today's progress and the computed streak update; refresh the page to verify the saved session and state.
5. Delete the habit from its menu and confirm. The habit and its history are removed.

## Code0 development log

The Code0 VS Code extension (`frigga.code0`) is installed and was opened in this workspace. Its review request could not run because Code0 reports that OpenRouter is not connected and the available Claude, Codex, Copilot, and Cursor CLIs are not installed. The extension returned no code feedback, so there are no Code0-generated changes or review findings to claim. This is an environment blocker to resolve before submission; see [`ai-log.md`](ai-log.md) for the exact attempt and what was independently verified here.

## Intentionally out of scope

| Feature | Reason for leaving it out of the two-day core |
|---|---|
| Categories, colors, and archiving | They add organization and restore flows without changing the core daily tracking workflow. |
| Weekday schedules | Schedule-aware streak counting needs a different definition of an eligible day. V1 treats every habit as daily. |
| 90-day heatmap and check-in notes | They expand history UI and data-entry scope beyond today's workflow. |
| Overview stats endpoint | The dashboard can calculate its small progress summary from the habit list response. |
| Rate limiting and frontend tests | Useful hardening, but backend behavior and the critical workflow are the time-box priorities. |
| Password reset and email verification | These require email delivery and account recovery flows. |
| Docker and CI | They are deployment conveniences rather than required for the local assessment run. |

## Known limitations

- All users share the fixed **Asia/Kolkata** calendar-day boundary; timezone preferences are not supported.
- JWTs are stored in `localStorage`, so a production deployment should consider an `httpOnly`, `Secure`, `SameSite` cookie and CSRF strategy.
- Streaks are computed from logs on each habit-list read. This avoids stale counters but can cost more as history grows.
- There is no password reset, email verification, refresh token, or server-side token revocation; the JWT expires after seven days.
- The app has no rate limiting, frontend automated tests, Docker setup, or CI pipeline.
- Production hosting and a public live demo are not configured in this repository.

## Roadmap

1. Add per-user timezone and weekday schedules, then make streaks count only eligible days and add boundary tests.
2. Move JWTs to secure `httpOnly` cookies, add CSRF protection, and provide logout/revocation behavior.
3. Add a 90-day history view with check-in notes and a small overview endpoint for efficient summaries.
