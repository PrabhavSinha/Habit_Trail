# Code0 activity log

Only record activity that actually happened. During this build the extension opened, but the configured provider could not execute a prompt.

| Activity | What I asked Code0 | What happened | Independent verification / outcome |
|---|---|---|---|
| Backend review attempt | Review date handling, the habit/date index, streak utility, ownership checks, and API errors; suggest edge cases without editing files. | Code0 showed `OpenRouter is not connected`. Its provider menu also reported the Claude, Codex, Copilot, and Cursor CLIs were not installed. No review response was generated. | I manually checked the date helper, unique `{ habit, date }` index, streak unit cases, user-scoped queries, duplicate-key mapping, and invalid-ID behavior; the backend suite is being run separately. This attempt does **not** count as Code0-assisted implementation. |

## To complete the assessment's Code0 requirement

Connect an available provider in Code0, then use it for three to five real development activities (for example: review the Mongoose indexes; propose streak edge cases; inspect auth/ownership handling; review a failing API test; explain the optimistic check-in flow). For each activity, record the exact prompt, what Code0 returned, what you checked by hand, and the outcome. Do not replace this note with invented usage.
