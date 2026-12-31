# Installation and first use

**Just getting started?** Follow one of the four simple, copy-and-paste methods in the [English README](../README.md) or [Hebrew README](../README.he.md). The rest of this guide covers optional, more technical setup and troubleshooting.

Career Practice Studio is a reusable **builder**, not a central hosted learning site. It gives your existing AI assistant one primary builder agent and a suite of independent specialist skills for onboarding, building, planning, coaching, progress, games, glossary, and validation. Together they create an independent, personalized career-practice site.

The GitHub repository is the primary distribution point. You do not need to deploy, connect to, or maintain an MCP server to install or use the builder. The optional read-only MCP implementation is an alternative way to retrieve public release material; it is not required for any installation path below.

No model API key, OpenAI Platform account, Anthropic Console balance, external LLM gateway, or paid project-specific subscription is required. Use the login and usage allowance of your existing assistant account. Your assistant's own feature availability, quota, administrator policy and hosting/storage limits still apply; the project cannot grant unavailable features or make a paid provider plan free. Decline separate billing or API-key setup for this workflow.

## Choose your installation route

| Environment | Recommended route |
| --- | --- |
| ChatGPT web/app with Skills enabled | Upload the portable skill, or use the GitHub repository directly |
| ChatGPT web/app without Skills | Repository link or authorized GitHub connection plus the bootstrap prompt |
| Claude web or Desktop with Skills enabled | Upload the portable skill and enable it |
| Claude Cowork | Use the enabled skill, or provide repository files in the connected workspace |
| Codex CLI/IDE/app with filesystem access | GitHub CLI installation of the complete skill suite |
| Claude Code | GitHub CLI installation of the complete skill suite |
| Gemini CLI | GitHub CLI installation of the complete skill suite |
| Cursor | GitHub CLI installation of the complete skill suite |
| VS Code / GitHub Copilot | GitHub CLI installation of the complete skill suite |
| Other supported coding agents | GitHub CLI with the correct agent identifier |
| Gemini web, or any other chat-only assistant | Repository link or upload + universal bootstrap prompt |

The public source is [tamarLevanoni/career-practice-studio](https://github.com/tamarLevanoni/career-practice-studio). The instructions below use that repository. They do not assert that a public MCP service, website, or release asset is already deployed.

## 1. Obtain a release

1. Open the repository and inspect its README, release notes, and [entry skill](../skills/career-practice-studio/SKILL.md) and [primary agent](../agents/career-practice-agent.md). Only install a version from a repository you trust.
2. Prefer the latest **tested main-branch revision**. Record the commit SHA (or explicitly selected release tag). Do not mix files from different versions.
3. For a hosted skill importer, download [the portable skill ZIP](https://github.com/tamarLevanoni/career-practice-studio/raw/main/downloads/career-practice-studio.zip), or obtain the newest successful CI workflow artifact. A local build can also produce it at `dist/skill/career-practice-studio.zip`. The archive installs a single launcher with bundled specialist instructions and source; it is not the GitHub repository source ZIP.
4. For assistants without native Skills, the [universal bootstrap prompt](../prompts/bootstrap.md), release rules, schemas, theme definitions, adapters, and template files are also available directly in the repository. Give the assistant read access to that release or provide the actual files as attachments.

The direct download is a reviewed installation snapshot. For a new site the launcher checks the current repository and loads the newest CI-passing revision. If a newer source cannot be fetched, the bundled snapshot is available as a disclosed offline fallback.

## 2. ChatGPT (web and desktop/mobile app)

### Native Skills

ChatGPT's Skills feature is documented for eligible Business, Enterprise, Healthcare and Edu workspaces, subject to rollout and administrative settings. The menu may not exist in all accounts or in every app. Personal subscription users should use the repository-link route below when the Skills feature is absent.

1. In a supported ChatGPT interface, open **Plugins**, then the **Skills** tab.
2. Use the Add menu and choose the upload-from-computer option. Select the portable `career-practice-studio.zip` if accepted by that interface.
3. Review the skill source and any scan or approval result. Do not circumvent blocked or workspace-managed restrictions. If the package importer is unavailable or rejects the format, use the GitHub route instead.
4. Confirm the skill appears in your installed skills. This installs the workflow only; it does not create a site.
5. Start a new conversation, choose an eligible model and any site-building/agent capabilities offered by your account, and send the first-use request in section 7.

### GitHub connection or direct link (no skill installation required)

1. If available, connect GitHub from ChatGPT's **Settings > Plugins** and authorize only the required repository/repositories in GitHub's own login flow. The connection and available chat surfaces depend on account policy. A public repository may also be accessible through the assistant's normal web tools without this connection.
2. Paste the repository URL and a tested commit SHA (or selected release tag) into a fresh conversation, together with the universal prompt in section 6.
3. Ask ChatGPT to read and use the identified release, then verify it can actually read the instructions and public assets. Connecting GitHub is not equivalent to installing a skill or giving it permission to write to GitHub.
4. If repository access is missing, download the release archive/reference files yourself and attach them to the chat where permitted. If archives cannot be read, extract the portable package locally and attach the relevant files or paste their contents. Do not ask for fabricated access or a model API key.
5. If ChatGPT has a native site builder, the assistant should create a private site using that verified capability. Otherwise it should return a local, standalone website or the build specification with a transparent limitation. Native Sites availability is separate from Skills and GitHub access.

Official documentation: [Skills in ChatGPT](https://help.openai.com/en/articles/20001066-skills-in-chatgpt), [Connecting GitHub to ChatGPT](https://help.openai.com/en/articles/11145903-connecting-github-to-chatgpt), [Creating and using ChatGPT Sites](https://help.openai.com/en/articles/20001339-creating-and-using-chatgpt-sites).

## 3. Claude (web, Desktop and Cowork)

### Native Claude Skills

1. Ensure Claude's code execution and file-creation capability is enabled under the account's capability settings. In managed workspaces, the administrator may first need to enable skills and execution.
2. Open **Customize > Skills** (or the current Skills page).
3. Choose the add/create-skill action and then the upload option; upload `career-practice-studio.zip`, containing the complete skill directory.
4. Enable the installed skill. If you are using Claude Desktop, check that the skill is available in the current signed-in experience; otherwise configure it in the web interface for your account or use the fallback below.
5. Open a conversation and send the first-use request in section 7. An enabled skill does not itself create a site.

### GitHub or local files if Skills is not available

Claude's GitHub integration can bring selected repositories or files into Chats and Projects where available. Attach the repository through the GitHub option, or paste the public repository URL and release tag. Provide the bootstrap prompt. If Claude cannot fetch the release, upload the extracted bundle or reference files instead. Confirm the release identity before setup.

### Cowork

If your existing paid Claude plan includes Cowork, open it in Claude Desktop, choose a private working folder for the new instance, and give it the installed skill or the portable release files. The folder should not be the shared source repository. Ask Cowork to inspect its available file, scheduling and storage capabilities and then perform onboarding. Cowork's access is limited by the folders, settings, and permissions you approve. Do not assume a background agent can access the site while the app is closed.

Claude may create a suitable Artifact, or generate the local static website files. Durable storage, private access, real practice-chat launching, and scheduling are separate features. Verify them before enabling them; otherwise use the local/manual fallback.

Official documentation: [Use skills in Claude](https://support.claude.com/en/articles/12512180-use-skills-in-claude), [Create custom skills](https://support.claude.com/en/articles/12512198-how-to-create-custom-skills), [GitHub integration](https://support.claude.com/en/articles/10167454-use-the-github-integration), [Install Claude Desktop and Cowork](https://support.claude.com/en/articles/10065433-install-claude-desktop), [Artifacts](https://support.claude.com/en/articles/17153992-what-are-artifacts-and-how-do-i-use-them).

## 4. Coding agents: install using GitHub CLI

This route uses the standard Agent Skills directory format, not a hosted MCP service. GitHub's native `gh skill` commands are currently a preview feature. Install or upgrade [GitHub CLI](https://cli.github.com/), then confirm that the installed version provides this feature:

```sh
gh --version
gh skill install --help
```

If GitHub CLI asks you to authenticate, use its normal account login flow, rather than creating a model API key. When a tool does not support `gh skill`, use the manual install below.

For user-wide installation on one computer, choose **one** command matching the assistant you already use. Each installs the entry skill and all independent specialists:

```sh
# Codex
gh skill install tamarLevanoni/career-practice-studio --all --agent codex --scope user

# Claude Code
gh skill install tamarLevanoni/career-practice-studio --all --agent claude-code --scope user

# Gemini CLI
gh skill install tamarLevanoni/career-practice-studio --all --agent gemini-cli --scope user

# Cursor
gh skill install tamarLevanoni/career-practice-studio --all --agent cursor --scope user

# VS Code / GitHub Copilot
gh skill install tamarLevanoni/career-practice-studio --all --agent github-copilot --scope user
```

For other coding agents, check the [current supported agent identifiers](https://cli.github.com/manual/gh_skill_install). Examples in the current manual include `antigravity`, `cline`, `amp`, `goose`, `opencode`, and `universal`. Use the identifier your actual environment recognizes; generic installation does not guarantee that an arbitrary client will discover the skill.

The suite's launcher is `career-practice-studio`; ask for that skill to start the primary agent. Specialist skills are `career-practice-onboarding`, `career-practice-build`, `career-practice-planning`, `career-practice-coach`, `career-practice-progress`, `career-practice-games`, `career-practice-glossary`, and `career-practice-validation`. The launcher coordinates them rather than creating separate independent site builders. A user-scoped installation is local to that machine. For a skill limited to a specific workspace, create/switch to that workspace and use `--scope project` instead. To install a specific revision, add `--pin TAG_OR_COMMIT`. An alternative is installing just the launcher, which must then obtain the primary agent and specialists from the same pinned release when used: `gh skill install tamarLevanoni/career-practice-studio skills/career-practice-studio --agent codex --scope user` (change the agent flag as needed). Preview and list commands:

```sh
gh skill preview tamarLevanoni/career-practice-studio career-practice-studio
gh skill list
```

Then begin a new session in a **separate private project directory**, ensure the assistant can discover the skill, and send the request in section 7. If the tool doesn't find it, restart/reload its agent session, or follow the official manual for the precise skill directory.

### Account login and where to start

| Agent | Start after installation |
| --- | --- |
| Codex | Open the new private project in your Codex CLI/IDE/app and sign in with your existing eligible ChatGPT account. Start a new task and explicitly request Career Practice Studio. |
| Claude Code | In a new private project directory, run `claude` and log in through your existing eligible Claude subscription; choose subscription login rather than Console if avoiding separate API billing. |
| Gemini CLI | In a new private project directory, start Gemini CLI and choose the Google account sign-in method if supported by your account/policy. Organization accounts may require additional administrator configuration. |
| Cursor | Open a new private project folder in Cursor, sign into your existing account, and start an Agent chat with the skill request. |
| VS Code / GitHub Copilot | Open a new private workspace, ensure the agent and skills features are available and signed in to your eligible Copilot account, and start a new agent conversation. |
| Other agent | Start its supported workspace/agent mode with your existing entitlement; verify the installed skill is actually visible. |

Selecting a model is optional and is done through the host's own model picker, if the account exposes one. A skill does not confer access to another model's provider account. Some clients and providers only support separately billed API usage; in those cases choose a subscription-native client or use the universal route, rather than adding that billing.

Official documentation: [GitHub CLI skill install](https://cli.github.com/manual/gh_skill_install), [GitHub CLI skill update](https://cli.github.com/manual/gh_skill_update), [Agent Skills specification](https://agentskills.io/specification), [Codex authentication](https://learn.chatgpt.com/docs/auth), [Claude Code setup](https://code.claude.com/docs/en/setup), [Gemini CLI authentication](https://geminicli.com/docs/get-started/authentication/), [Gemini CLI skills management](https://geminicli.com/docs/cli/using-agent-skills/), [Cursor Agent Skills support](https://cursor.com/blog/dynamic-context-discovery), [Agent Skills in VS Code](https://code.visualstudio.com/docs/agent-customization/agent-skills).

## 5. Manual installation for a filesystem-enabled assistant

1. Download/extract the reviewed portable skill package or obtain all nine directories under `skills/`, along with the primary agent and reference files at your chosen GitHub revision.
2. Copy the **whole** skill suite (not just `SKILL.md`) and keep its release reference files available into the agent's documented project-level or user-level skill directory. Different clients use different locations. Check the current official docs instead of guessing.
3. Open a separate private project folder and ask the agent to identify the skill. If it cannot, reference the local launcher `SKILL.md`, primary agent and support files explicitly or use the universal bootstrap prompt.
4. Keep the source and your generated personal website in separate directories/repos. Never commit a résumé or progress history into the public source repository.

## 6. Universal route (Gemini web, ChatGPT/Claude without Skills, other assistants)

No installation is necessary. Use the assistant's own chat/file upload capability and this small starter message, selecting a release tag if desired:

```text
Build my independent personal career-practice website using Career Practice Studio.

Source repository: https://github.com/tamarLevanoni/career-practice-studio
Use its newest CI-passing main-branch revision (or a reviewed commit/tag I choose).

First retrieve skills/career-practice-studio/SKILL.md,
agents/career-practice-agent.md, prompts/bootstrap.md, and all specialist
skills referenced by the primary agent from the same release.
Identify the release exactly, inspect your actual available tools and current
official platform documentation if uncertain, and ask me the onboarding
questions before creating the site.

Use my existing account/model and available site/artifact/file-building tools.
Do not request model API keys, separate billing, or publish personal data.
If you cannot read the repository, tell me which files to upload. Report any
unsupported capabilities and choose a working local/manual fallback.
```

The full [bootstrap prompt](../prompts/bootstrap.md) is the canonical portable instruction. It is intentionally separate from any hosted MCP configuration. If chat cannot access links or attachments, paste the prompt and the relevant public release files. If the environment cannot create files at all, it can still output an onboarding result and an implementation package/specification for a capable assistant. It cannot truthfully claim to have created, hosted, tested or updated a site.

## 7. Using the builder for the first time

Installing a skill, connecting GitHub, and opening a release are only setup. A real build starts when you explicitly ask the selected assistant to run the workflow:

```text
Use Career Practice Studio to build my new personal career-practice website.
Ask me for my goals, professional background and topic preferences, and let
me choose the design, colors, language and available model before building.
Use the latest tested revision for this new site, with no paid model API.
```

You can supply a résumé, project summaries, a list of topics, or just describe what you want to practice. Do not provide personal data until you understand which assistant and storage location will receive it. The source repository contains public builder materials only.

Onboarding is followed by:

1. Confirming an inferred skill map from your input, not a preset profession.
2. Choosing a theme and language and confirming the exercise plan.
3. Probing the selected host's actual creation, private storage, conversation, and scheduling capabilities.
4. Creating a new independent instance with its own public rules/template snapshot and private learning data. The host must not create public hosting or overwrite an existing instance without your confirmation.
5. Checking a first practice cycle, local or native persistence, and supported interaction features. The assistant then gives the verified private site link or local start instructions.

Without native site creation, the standalone template can be built locally with a supported coding environment. A repository checkout with Node.js 22+ can run its provided `npm run build:template` and preview instructions in the repository README; the generic demo should still be personalized by the agent's onboarding. Static sites cannot invoke a subscription-only LLM session, keep a server-side database, or perform unattended daily generation just by including a web page. Where supported, use the host's verified integrations. Otherwise use structured import/export and request fresh practice content from the assistant on demand.

## 8. Future updates without altering existing sites

Updating the builder does **not** update a previously built personal site. Each site keeps its original release identity and rule snapshot. Existing users continue to practice against that version, including with a newly updated builder. They must explicitly opt into a separate migration to change it.

- GitHub-link route: resolve the newest tested main-branch revision when requesting a *new build*. No installed skill is necessary.
- Native hosted skills: an uploaded archive is a snapshot. Re-download/reinstall an updated package if desired; do not assume GitHub changes automatically sync to your uploaded skill. Organization sharing behavior is host-specific. Release discovery for new builds is separate from modifying existing instances.
- GitHub CLI installations: check for and apply an update to the installed skill, not to any site directory:

```sh
gh skill update career-practice-studio career-practice-onboarding career-practice-build career-practice-planning career-practice-coach career-practice-progress career-practice-games career-practice-glossary career-practice-validation --dry-run
gh skill update career-practice-studio career-practice-onboarding career-practice-build career-practice-planning career-practice-coach career-practice-progress career-practice-games career-practice-glossary career-practice-validation
```

  Keep all suite members at a consistent release; inspect source identity and refuse to mix revisions. Pinned GitHub CLI skill copies remain pinned until explicitly unpinned or reinstalled. Inspect new versions first; the CLI tracks the original source repository.

Do not fetch latest rules at practice runtime. Never apply the current builder to an existing instance as an unsolicited upgrade. If a host cannot establish the original revision, ask the user for the site-specific release manifest or refuse to silently replace its rules.

## 9. Troubleshooting and validation status

- **The assistant says it needs an API key:** do not provide one for this workflow. Switch to account-based authentication where available or to the universal prompt route.
- **It cannot read GitHub:** provide the actual release files from a trusted checkout/ZIP. GitHub connection, indexing, and repository permissions vary.
- **Skills menu missing:** the account or surface does not expose native Skills. Use the repository link + prompt; installing a native skill is optional.
- **No private hosting, persistence or automation available:** use the verified supported mode (including a local file-based site or manual import/export) and disclose exactly what is missing. Do not fabricate links, scheduled jobs, data, or successful tests.
- **The assistant starts modifying a previously built website:** stop and confirm that the current task is a new instance or obtain explicit migration consent.
- **Installation succeeds but no site appears:** start the workflow with section 7. Installation alone does not create or host any website.

Installation routes and command flags in this guide have been checked against the linked providers' current official documentation. They have not all been exercised in authenticated live accounts. Actual availability and behavior must be verified by the assistant within the user's environment.
