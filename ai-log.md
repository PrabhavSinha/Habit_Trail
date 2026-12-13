# Code0 activity log

This log records completed CodeZero activities with separate prompts, findings, independent checks, and conclusions. Earlier attempts that produced no review are omitted and are not counted.

## Completed activity 1: Correctness review

**Prompt**

> Review the HabitTrail repository for correctness. Focus on streak and date handling, API validation and error responses, authentication, and habit ownership checks. Do not edit files. List concrete bugs or edge cases you find, with file paths and a short explanation. If a check passes, say what you inspected. Don’t guess when you can’t verify something.

**CodeZero result**

- Reported two timezone issues in `server/src/utils/streak.js` and `server/src/utils/today.js`.
- Noted that habit update validators lack custom `.withMessage()` messages.
- Flagged that duplicate-email registration returns `409`, revealing that the email is registered.
- Reported authentication, ownership checks, and central error handling as passing.

**Independent verification**

- Read `streak.js`, `today.js`, the undo controller, route validators, and the relevant tests.
- The two timezone findings are false positives. The code operates on `YYYY-MM-DD` calendar strings; UTC is used for timezone-independent calendar-day arithmetic and round-trip validation.
- The update validators do return generic validation messages. This is a small usability improvement, not a correctness failure.
- Duplicate registration intentionally returns `409` and is covered by an API test; keep this behavior for now.

**Conclusion**

The review found one low-impact validation-message improvement, but its two main date findings were incorrect. No application code was changed from this review.

## Completed activity 2: Schema and index review

**Prompt**

> Review HabitTrail’s Mongoose data models and indexes. Read the User, Habit, and HabitLog models, and the API tests that exercise registration and duplicate check-ins. Explain what each unique index guarantees, whether ownership is consistently represented, and identify any schema or index mismatch. Do not edit files. Give file paths and cite the code you inspected.

**CodeZero result**

- Explained the unique email index on `User` and the unique `{ habit, date }` index on `HabitLog`.
- Flagged that `HabitLog.user` is duplicated ownership data and the schema does not enforce that it matches the habit's owner.
- Noted that the date regex accepts impossible dates such as `2025-02-31`.
- Raised possible hardening around index creation at startup and model-level email validation.
- The OpenRouter free-model usage notice reached **55 of 50 requests used today** after this response.

**Independent verification**

- Read `server/src/models/User.js`, `Habit.js`, `HabitLog.js`, `server/src/controllers/habitController.js`, `server/src/config/db.js`, and `server/tests/api.test.js`.
- `{ habit, date }` correctly prevents duplicate check-ins for the same habit and day. API controllers check habit ownership and set the log's user from the authenticated request.
- A direct model/database write could make `HabitLog.user` disagree with `Habit.user`; this is a defense-in-depth gap, not a demonstrated API bug.
- The schema regex checks date shape, not calendar validity. API check-ins generate today's date, while undo validates the calendar date, so the impossible-date case is not reachable through those API paths.
- Email format is validated and normalized by the auth routes. Model-level validation would additionally protect writes that bypass the routes.

**Conclusion**

The indexes support the intended API behavior. The main caveats concern defense in depth for direct model/database writes. CodeZero made no edits.

## Completed activity 3: Production deployment review

**Prompt**

> Review the new single-service production setup: API client defaults, Vite proxy, Express static serving only in production, and `render.yaml` build/start/health config. Trace local and production requests. Identify concrete deployment or security problems with file paths. Do not edit files; distinguish confirmed findings from assumptions.

**CodeZero result**

- Flagged a production API URL falling back to `http://localhost:5000/api`, which would send a deployed browser to the reviewer’s own computer.
- Flagged the CORS default of `http://localhost:5173` as a problem if the client and API were on separate production origins.
- Confirmed the Render commands, health endpoint, generated JWT secret, and static build path, and noted that `MONGODB_URI` must be supplied privately.
- Noted that recreating a service with a newly generated `JWT_SECRET` invalidates existing tokens.

**Independent verification**

- Re-read `client/src/api/client.js`, `client/vite.config.js`, `server/src/app.js`, and `render.yaml` in the current working tree.
- The report’s localhost API finding described the earlier API client. The current client uses relative `/api`, and Vite proxies `/api` during local development.
- The production client and API share one origin, so the separate-origin CORS concern does not apply to the Render setup. `CLIENT_ORIGIN` is only needed if the frontend is hosted separately.
- Confirmed that the static path resolves to `client/dist`. A production smoke check returned the client at `/`, `200` from `/api/health`, and `404` from an unknown `/api` route.
- Confirmed `MONGODB_URI` is provided through deployment settings and is not committed. Regenerating the JWT secret would invalidate sessions as noted.

**Conclusion**

The review caught a real issue in the earlier API URL default; the current same-origin default fixes it. The CORS warning is not applicable to the single-service deployment. The Render service still needs a private Atlas URI at deploy time. CodeZero made no edits.

## Completed activity 4: Validation and test review

**Prompt**

> Review HabitTrail’s backend validation and tests, especially habit update messages and `HabitLog` calendar-date validation. Check the routes, model, error handler, and relevant tests. Identify concrete gaps or confirm what passes, with file paths. Do not edit files or guess.

**CodeZero result**

- Flagged missing custom `.withMessage()` text on habit update validators in `server/src/routes/habitRoutes.js`.
- Flagged that the `HabitLog` model checked date formatting but not whether a date exists on the calendar.
- Noted there was no test for a date such as `2025-02-30` that matches the `YYYY-MM-DD` shape but is calendar-invalid.
- Confirmed create/auth validation messages, central error mapping, ObjectId checks, future-date rejection, duplicate-key handling, and async route wrapping.

**Independent verification**

- Re-read the route, model, date helper, controller, error handler, and tests. The identified gaps matched the code at review time.
- Added specific validation messages for habit updates and applied `isValidDateString` to the `HabitLog` model.
- Added API coverage for an impossible undo date and a model-level validation test for an impossible check-in date.
- Ran `npm test`: all 34 tests pass across three test files. Ran `npm run build`: the client production build succeeds.

**Conclusion**

The review identified concrete usability and defense-in-depth gaps. They are fixed and independently verified in the current working tree. CodeZero made no edits.
