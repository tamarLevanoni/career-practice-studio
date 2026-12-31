# Career Practice Studio

Create a **private, independent career-practice site** from your résumé, projects, goals, or simply a list of topics. The public MCP server distributes the latest approved release of templates, learning rules and setup guides; your AI builds your own copy using its available tools. You do not give us your résumé or an LLM API key.

> **Development preview (0.1.0).** Public hosting and marketplace approval have not been completed. Native per-provider deployment, private writeback, scheduled runs and chat launching must pass a real environment test. The local browser template is the fallback; it is not an always-running cloud AI service.

## Quick start

1. Connect the public MCP server URL supplied by the maintainer (after deployment) using one of the installation guides below.
2. Start a chat with your installed connector and ask:

   > Use Career Practice Studio. Build my private, personalized career-practice website. Start by loading the latest release and asking about my background, goals and design preferences. Inspect this environment's available tools and documentation, choose the best no-paid-API implementation, and build and verify it.


3. Share a résumé, project links, job description, or a list of skills **inside your AI chat only**; any combination is fine. Review the proposed skill map and choose a theme, schedule, website language and learning language separately.
4. The AI fetches the pinned release, builds an independent instance, creates the first plan, verifies persistence and offers automation **only if supported**. If a required capability is missing, use the manual import/export workflow.
5. Open the actual private site or local preview link the AI verifies. Keep the setup chat for maintenance. No fabricated URLs.

### Endpoint

Use the maintainer's actual published HTTPS endpoint, ending in `/mcp`. No public endpoint exists in this development bundle. In all examples below, replace `https://YOUR-SERVER.example/mcp` with that verified URL. No API key, OAuth or account details are needed for the **public read-only** connector. Your own AI account, plan and permissions still apply.

## Install by AI environment

An MCP connector connects to the *client*, not directly to a particular model. Pick your preferred model inside that client; availability depends on your plan. Do not paste provider API keys, cookies, or tokens into the connector. For changes in current UI/CLI, consult the linked official documentation or the current tool help.

| Environment | Installation | Site mode |
| --- | --- | --- |
| ChatGPT (web) | Plugins → + → Add custom MCP server → URL → No authentication → acknowledge trust warning → Create as a plugin → Install; invoke with @ in a fresh eligible chat. [Official instructions](https://developers.openai.com/plugins/quickstart) | Prefer native ChatGPT Sites where eligible; local/manual fallback |
| Claude (web/Desktop/Cowork) | Connectors → Add → Custom/Web connector → URL → No sign-in, enable in chat. Workspace users may need an authorized admin. [Official instructions](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp) | Prefer own Artifact or other verified private environment; Cowork scheduling only after writeback proof |
| Codex CLI | `codex mcp add career-practice --url https://YOUR-SERVER.example/mcp` then `codex mcp list`. [Official docs](https://developers.openai.com/learn/docs-mcp) | Native Sites if available; otherwise local standalone site |
| Claude Code | `claude mcp add --transport http career-practice https://YOUR-SERVER.example/mcp`; use `claude mcp list` or `/mcp`. Add `--scope user` if appropriate. [Official docs](https://code.claude.com/docs/en/mcp) | Local standalone site or supported native artifact |
| Gemini CLI | Sign in using Google account (no Gemini API key needed in supported interactive mode); `gemini mcp add --transport http career-practice https://YOUR-SERVER.example/mcp`; `gemini mcp list`. [MCP docs](https://geminicli.com/docs/tools/mcp-server/) · [Sign-in](https://geminicli.com/docs/get-started/authentication/) | Local standalone site (manual updates by default) |
| Cursor | Settings → Tools & MCP → Add custom MCP, or add the server URL in the project's `.cursor/mcp.json` under `mcpServers`. Confirm current UI and trust prompts. [Guide](https://cursor.com/guides/coding-agent-mcp) | Local standalone site |
| GitHub Copilot / VS Code | Command Palette → MCP: Add Server → HTTP → endpoint → choose intended Copilot Global or workspace configuration. Confirm server tools are visible in the relevant agent. [Official docs](https://code.visualstudio.com/docs/agent-customization/mcp-servers) | Local standalone site |
| Other MCP-capable clients | Add the URL as a remote **Streamable HTTP** server without credentials. Use a client supporting tool calls and check its current docs. | Capability discovery + local/manual fallback |

For Cursor-style `mcpServers` configuration (merge this entry; don't overwrite unrelated entries):

```json
{
  "mcpServers": {
    "career-practice": {"url": "https://YOUR-SERVER.example/mcp"}
  }
}
```

If your ordinary Gemini web chat or other client does not support adding custom remote MCP servers, use a supported client (such as Gemini CLI) or the repository's [bootstrap prompt](prompts/bootstrap.md) directly. Model selection alone does not grant tools.

For a maintainer or developer with local file tools, the optional `node scripts/fetch-release.mjs <verified-endpoint> <fresh-directory>` helper downloads the exact approved snapshot, checks every SHA-256 and refuses existing destinations. Do not execute a remote bundle unless you trust its publisher.

## What users get

- Flexible four-slot daily plan by default, 5–10, 10–15, 20–25, 45–60 minutes; no backlog or required streak.
- Short games, glossary, optional unique mnemonic illustrations prepared outside practice chats; plans shaped by the user's background, market interests and demonstrated evidence.
- Incremental guided feedback: one question or hint at a time, no answer before attempt unless requested, no numeric overall score.
- Compact skill assessment anchored to actual evidence, separating independent work, hints, explanations and game recognition.
- Six themes, English-first mobile-friendly UI, independent private data, import/export. Explicit choice of website interface language and learning/feedback language; any additional interface language can be installed via a validated AI-generated locale pack.
- Frozen release: existing sites never fetch changing public learning rules at runtime.

## No paid LLM API: what that means

The **central server only returns static versioned content**, never calls an LLM, stores user information or acts as a proxy. The selected AI assistant uses its own official model allowance. No sharing of subscription credentials, no token scraping, no automatic switch to paid APIs. Plan availability, usage limits and provider policies still apply; external hosting may have separate quotas and costs. If a capability would require payment, ask the user and use a no-cost manual fallback instead. Model access, hosting, durable storage and background scheduling are distinct capabilities.

### Capability tiers (target, not a promise)

| Tier | Requirements | Experience |
| --- | --- | --- |
| Full | Private durable store, authenticated writer, supported unattended agent + verified scheduling | Daily updates + guided practice with automatic read/write |
| Connected/manual | Private storage and AI chat, but no verified unattended writer | Generate today's content on demand and save through a connected tool or validated JSON |
| Local | Browser + supported interactive AI, no persistent remote service | Local template, import/export plans and feedback, manual practice launch; data is browser/device-specific |

ChatGPT Sites is plan-gated ([docs](https://help.openai.com/en/articles/20001339-creating-and-using-chatgpt-sites)). Claude personal Artifact storage and connected-app features may depend on a paid Claude plan ([docs](https://support.claude.com/en/articles/17153992-what-are-artifacts-and-how-do-i-use-them)). Cowork schedules are plan-gated ([docs](https://support.claude.com/en/articles/13854387-schedule-recurring-tasks-in-claude-cowork)). The generic template does not provide an automatic background AI worker.

## Developer quick start

Prerequisite: Node.js 22+ (24 recommended). No provider keys and no npm dependencies for the local preview/test build.

```sh
npm test
npm run check
npm run build:template
npm run preview
```

Open the local URL the preview command prints. Use the template's import/export UI to exercise the workflows; real personalized content is generated by the user's assistant. Do not put private content in Git.

See [MCP server development and deployment](apps/mcp-server/README.md) for local protocol smoke tests and publishing. Connect the Git repository to Cloudflare Workers and deploy only after testing; see [Cloudflare remote MCP](https://developers.cloudflare.com/agents/model-context-protocol/guides/remote-mcp-server/) and [Git integration](https://developers.cloudflare.com/workers/ci-cd/builds/git-integration/). A developer's free Worker quota is finite. Start with a free plan, and do not enable billing automatically.

## Architecture / contribution

- [Build blueprint](docs/blueprint.md) — required build workflow and acceptance criteria
- [Onboarding](docs/onboarding.md) — ask only missing information
- [Validation](docs/validation.md) — exact verification and failure paths
- [ChatGPT adapter](adapters/chatgpt.md), [Claude adapter](adapters/claude.md), [generic adapter](adapters/generic.md)
- `packages/core/`: frozen portable rules, theme catalog, JSON contracts and tested learning reducers.
- `templates/personal/`: working local-first browser starter.
- `apps/mcp-server/`: public read-only versioned distribution server.
- `plugins/`: optional connector/plugin packaging and release instructions.

### Release policy

Publish immutable, reviewed source snapshots with version and content identity. A build pins one release, writes its own configuration/rules and keeps its data independent. On a release mismatch, stop and retry the build with one complete release. New deployments can retrieve newer releases; existing sites and scheduled prompts must **not** pull latest policies. Upgrade only at the owner's request after an export/backup and compatibility check.

### Implementation status

This is the beginning of the project, not a completed public plugin. The portable rules, starter site, MCP server and validation are developed independently; check test results and the release notes before use. Public marketplace submission, hosting and full cross-client integration are deliberately later gates.
