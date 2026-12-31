# Validation gates

## Must pass on every build
- One frozen releaseId/version; all files match approved release, no personal data or secrets in downloaded template, no live latest dependency.
- Topics and title derive from user input, never assume Full Stack. Test with a non-developer (e.g. customer support or design) and a Full Stack user. Self-reported skill vs demonstrated evidence remains separate.
- Four daily slots default durations 5–10, 10–15, 20–25, 45–60; no tasks on rest day and idempotent same-date retry. Dates interpreted in user's timezone. Missing day isn't a weakness or required catch-up.
- Daily games 10–15 accurate and distinct; 40% reinforcement/30% practiced/30% new over time, priorities based on user. Type-specific answer/options/order/pairs validated. No spoilers in practice prompt. No AI per game click.
- Concepts canonical/deduped, 2–4 per task, prepared during publishing; independent illustrations, no spoilers, no generation in practice chat; preserve prior art and use pending when unsupported.
- Start/resume reads actual saved task criteria and history. Only one focused hint; no solution unless user explicitly requests. Evidence based on actual answers, not inactivity. Games recognition only. No numerical overall grade; compact unique skill summaries and evidence history.
- Feedback writeback and retry stable entry ID, no doubled attempts, no false completion. No real project mutations by assessment.
- Mobile/desktop layout, keyboard controls, confirmed site language, separate learning language, complete localized UI and correct RTL/LTR, readable contrasts, settings save, 6 design themes, import/export round trip, no broken link; no fabricated chat URL.
- Storage verified through reload or host readback; private access independently confirmed. Import validation, conflict preservation, explicit deletes/export. Don't put answers in public MCP calls.
- Provider's ordinary account allowance only. Paid APIs/credits/hosting not silently enabled. Explicitly tell the user if limits make a function unavailable.

## Extra gates for full mode
- Personal write endpoint authenticates the actual owner; operations scoped to that instance. Unauthorized caller and cross-user request fail. No tokens in browser bundle or prompts.
- Test fresh/background identity without signed-in visitor (not just local preview). Actual write and readback of disposable record; clean it up. Then schedule and verify linked state, timezone, pause behavior. If unsupported, change tier to manual.
- Verify actual chat link supplied by host or user; if not possible, copy prompt + open chat platform instead. No inferred URL.
- Tests cover outage/limit and retry; mark images pending rather than failing whole plan.
- Confirm provider-specific API/platform capabilities with up-to-date official docs. A working remote MCP connection alone does **not** validate the site's hosting, storage or scheduler.

## Report
For each item: verified, unsupported, or pending with reason. Do not call a plan completed because a prompt was stored, test passed only locally, or a task was scheduled. Never deploy or publish an unrelated existing site. Return the verified site URL or local run instructions.
