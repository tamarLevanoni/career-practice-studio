# Claude / Claude Code adapter

Check current Claude tools and official help before choosing implementation:
- https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp
- https://support.claude.com/en/articles/17153992-what-are-artifacts-and-how-do-i-use-them
- https://support.claude.com/en/articles/13854387-schedule-recurring-tasks-in-claude-cowork

1. The public GitHub repository (or optional read-only MCP connector) supplies versioned build materials only. Choose an **Artifact owned by this user**, not a shared artifact maintained by the public plugin author. If artifact code creation/native data features are available, build a private interactive artifact using pinned rules, approved theme and schemas. Do not use shared storage or publish personal information. If Artifact cannot deliver durable storage on user's plan, use generic local template with import/export.
2. Where AI-powered Artifact features are available and authorized, use Claude directly in the Artifact using the user's own plan allowance, not a Claude API key. Otherwise practice or generation happens in the user's own Claude chat and returns structured data.
3. Personal storage and connector access are distinct from background job access. Test actual read/write across sessions. If a separate user-owned authorized MCP writer/storage is available, validate it. Do not assume Cowork can write into Artifact storage just because it supports schedules. Only create a Cowork recurring task after confirming paid plan eligibility, the intended private writer and readback in unattended context; if unavailable, manual generation.
4. Use actual verified remote links only. No assumed Claude conversation creation API. Use copy-prompt launch or native Artifact chat if direct launch unavailable.
5. Claude Code with file tools can use generic local template. Its native artifact support is optional and must be tested. No credentials or hidden automation workarounds.
6. Mobile UI and all frozen learning rules preserved. Verify storage owner and sharing settings; disclose local/device-only limits.
