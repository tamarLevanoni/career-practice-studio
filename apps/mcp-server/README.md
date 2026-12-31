# Read-only public MCP server

This server distributes reviewed files from one immutable, content-addressed release. It does **not** generate exercises, call a model API, receive CVs, store chat histories, modify personal websites, or create accounts. Provider-specific data and AI usage stay in the user's own instance and account.

## Run locally

From the repository root, using Node.js 22 or newer:

```sh
node --test apps/mcp-server/*.test.mjs
node apps/mcp-server/build-release.mjs
node apps/mcp-server/dev.mjs
```

Connect an MCP client that can reach your machine to `http://127.0.0.1:8787/mcp`. The process binds only to loopback; cloud-hosted clients will need a separately deployed public HTTPS endpoint, not localhost. Health check: `curl http://127.0.0.1:8787/health`.

For a manual JSON-RPC smoke test (legacy handshake-compatible transport):

```sh
curl -s http://127.0.0.1:8787/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-11-25","capabilities":{},"clientInfo":{"name":"manual","version":"1"}}}'
curl -s http://127.0.0.1:8787/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -H 'MCP-Protocol-Version: 2025-11-25' \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"get_latest_release","arguments":{}}}'
```

Modern clients use the `2026-07-28` per-request metadata and matching HTTP headers. Legacy streamable HTTP clients can negotiate `2025-11-25`, `2025-06-18`, or `2025-03-26`. JSON-only responses are used. The endpoint deliberately does not support the old standalone HTTP+SSE transport, dynamic tool lists, sessions or subscriptions; clients that require only the old SSE transport need another supported connection.

## Deploy to a maintainer-owned Cloudflare Worker

Create or use a Cloudflare account and verify the applicable limits and costs first. The maintainer (not the learners) deploys this server. Do not place secrets or provider API keys in this repository.

```sh
cd apps/mcp-server
npx wrangler login
npx wrangler deploy
```

The custom Wrangler build command calls `build-release.mjs`, which embeds an explicitly allowlisted source tree; no public request can read from disk or access arbitrary repository files. Use the HTTPS URL Wrangler actually returns, adding `/mcp`. Never advertise a guessed or localhost URL as the public address.

If setting up a Git integration, use this directory as the Worker root, retain access to the complete repository at build time, and run the custom build command before each deployment. Deploy approved releases only. The generated bundle is ignored by Git. Check a freshly deployed endpoint with MCP Inspector and a second test account before publishing installation instructions.

All calls are anonymous and read-only because all served content is intentionally public. Browser cross-origin access is denied unless the exact origin is explicitly listed in a comma-separated `ALLOWED_ORIGINS` Worker setting. Server-to-server MCP clients generally omit Origin. Restrict request logs and keep observability disabled for this public endpoint. Add maintainer-controlled rate limits if necessary; don't enable usage-based billing on behalf of learners.

## Build handoff

1. Call `get_latest_release({})` once, and keep returned `releaseId` unchanged.
2. Read onboarding, learning rules, schema, blueprint, platform adapter, and themes with that `releaseId`; collect the user's inputs on their host, never as MCP arguments.
3. Call `get_template_files({releaseId})` for the reviewed file manifest. Read exact paths with `get_template_files({releaseId,path,offset,limit})`. Offset/limit measure Unicode code points (not bytes or UTF-16 indices); continue using `nextOffset` until null.
4. Verify the SHA-256 of reconstructed UTF-8 bytes against the manifest. Materialize files into the independent instance. Freeze selected files, instructions and version. Do not implement a runtime dependency on this public latest endpoint.
5. If release IDs differ, stop. Existing personal sites are not updated by this service. If a maintainer redeploys while a new instance is bootstrapping, restart the incomplete build from one release. Older release assets should be retained in tagged immutable Git releases; this server serves only the currently deployed release.

## Compliance and interoperability notes

The server implements the specific MCP methods needed for a read-only distributor. It accepts legacy initialize/list/call and modern server/discover/list/call, validates protocol headers, applies strict tool allowlists, and refuses unsafe paths or unrecognized input. Automated unit tests exercise both protocol eras, invalid data, release pinning, Unicode chunking, origin checks, and request limits. It has not yet been validated in live provider accounts or deployed.

References:
- [Modern MCP Streamable HTTP transport](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http)
- [MCP protocol compatibility](https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning)
- [Legacy Streamable HTTP transport](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports)
- [MCP Tools](https://modelcontextprotocol.io/specification/2026-07-28/server/tools)
- [ChatGPT MCP connection and testing](https://developers.openai.com/plugins/deploy/connect-chatgpt)
