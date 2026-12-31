# Distribution

The same read-only public HTTPS MCP endpoint can be added to any compatible remote MCP client. See the repository README for installation. No public endpoint is included in this development version.

For ChatGPT directory submission, once the Worker has a verified stable URL, package the connector + the bootstrap onboarding skill following the **current** official format and review process:
- https://developers.openai.com/plugins/build/plugins
- https://developers.openai.com/plugins/deploy/submission

For Claude distribution, consult the current connector/plugin packaging docs. Direct custom remote MCP connection is the first supported distribution path. Don't assume one marketplace package can be installed in every client. Keep server URL stable; expose current approved release via versioned tools, not a mutable script downloaded at runtime by existing sites. Public marketplace submission and publisher verification are separate, not automatic.

The repo's prompts/bootstrap.md is the portable invocation and can also be used without a directory listing. Do not commit real credentials or template user data.
