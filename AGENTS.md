# Career Practice Studio — project instructions

- Preserve a provider-neutral learning core and immutable release contract. Never add profession-specific assumptions to core defaults.
- No paid LLM API in default workflows. Models run only in each user's authorized assistant; no embedded provider keys, session tokens or scraping.
- GitHub is the primary release source. The optional public MCP tools accept only public release/theme/platform/file identifiers. Never put personal data into the repo, build bundle, logs or public MCP requests.
- Keep each user instance independent, frozen on its chosen release. For each new site the primary agent resolves the newest CI-passing GitHub commit once, then invokes the specialist skills and supported subagents; the existing site never refreshes. A new installer fetches latest once; existing instance does not auto-update. Upgrade requires explicit owner approval and backup.
- For provider-specific work: inspect actual environment, capabilities and official documentation before implementing. Do not invent tools, links, schedules, permission or cross-client parity. Use local/manual fallback if missing.
- Run `npm test` and `npm run check`; update tests/docs and release version on changes. Refresh downloads/career-practice-studio.zip when changing the portable launcher; build from reviewed source without claiming an unpublished Git commit. Keep GitHub Actions read-only. Keep README installation instructions accurate; test real client before claiming support. No public publication or enabling paid services without user approval.
