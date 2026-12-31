# Career Practice Studio

**[עברית — התחלה מהירה](README.he.md)** · English

Create your own private website for career practice, learning, and interview preparation. Bring a résumé, a project, a list of topics, or just a goal — the AI builds a learning space around you.

**Use the AI account you already have. No separate API key, server, or installation is required to try it.**

## Start here — choose just one method

### 1. Paste into an AI chat (recommended)

Open a new conversation in [ChatGPT](https://chatgpt.com/), [Claude](https://claude.ai/), [Gemini](https://gemini.google.com/), or your preferred assistant. Click the copy icon on this message and paste it into the chat:

```text
Build my private personal practice website using Career Practice Studio:
https://github.com/tamarLevanoni/career-practice-studio

Read the latest tested revision and run skills/career-practice-studio/SKILL.md
and agents/career-practice-agent.md. Ask me about my goals, optional background or projects, topics,
design, colors, site language, learning language, schedule and available model.
Use your actual tools and skills, without a paid API key. Verify the result.
If you cannot read the repository, tell me which files to attach.
```

Answer the agent's questions. It will guide you through the rest. If your chat offers a GitHub connection, you can also give it access to this public repository and send the same message.

### 2. Already using a coding assistant?

In Codex, Claude Code, Cursor, Gemini CLI, GitHub Copilot, or another coding agent, open a new private project folder and paste this request into the agent. No terminal installation is needed for this route.

```text
Use Career Practice Studio from
https://github.com/tamarLevanoni/career-practice-studio
to build a new independent private practice website in this folder.

Read the latest tested project revision and run its launcher and primary agent.
Ask me the onboarding questions and use your available specialist skills,
subagents and existing account. Build and test the site without a paid API key.
```

### 3. Attach the ready-made package if the AI cannot read GitHub

1. [Download career-practice-studio.zip](https://github.com/tamarLevanoni/career-practice-studio/raw/main/downloads/career-practice-studio.zip).
2. Attach it to a new chat. If your assistant cannot read ZIP files, extract it and attach the files it requests.
3. Copy and send:

```text
Use the attached Career Practice Studio package to build my own private,
personalized practice website. Run its launcher and primary agent; use the newest
tested GitHub revision if accessible, or the bundled snapshot otherwise.
Ask me the onboarding questions and use my existing AI account.
Do not require a paid API key. Check that the result actually works.
```

### 4. Want to keep it as an installed skill? (optional)

If your ChatGPT or Claude account has a Skills menu:

1. [Download the skill ZIP](https://github.com/tamarLevanoni/career-practice-studio/raw/main/downloads/career-practice-studio.zip).
2. In ChatGPT, open Plugins → Skills; in Claude, open Customize → Skills. Add the ZIP using the upload option if available.
3. Start a new chat and paste:

```text
Use my installed career-practice-studio skill to build my own new private
practice website. Start with onboarding and my design and language preferences.
Use the latest tested source for this new site, my existing account and
available tools. Do not require a paid API key.
```

If you do not see Skills, use method 1 or 3 instead. You do not need to install anything else.

> The assistant's site-building and scheduling capabilities depend on its account. It should check what actually works and offer a local/manual alternative when necessary.

## What happens next?

The agent asks what you want to learn, then lets you choose the design, colors, website language, learning language, practice days, time and available AI model. It builds and tests a new private site for you.

## Example: a real personal practice website

These are screenshots of the original Hebrew Full Stack practice site that inspired Career Practice Studio, shared with its owner's permission. They show one person's selected design and subject areas, not a fixed template. Your site can use different languages, colors, topics and goals. Exact features and visual results depend on your assistant's capabilities.

| Daily practice | Short practice games |
| --- | --- |
| [![Four optional daily practice tasks](docs/screenshots/daily.jpg)](docs/screenshots/daily.jpg) | [![Interactive games and practice focus](docs/screenshots/games.jpg)](docs/screenshots/games.jpg) |
| **Illustrated personal glossary** | **Professional progress and focus areas** |
| [![Illustrated concept cards](docs/screenshots/glossary.jpg)](docs/screenshots/glossary.jpg) | [![Evidence-based strengths and areas for improvement](docs/screenshots/progress.jpg)](docs/screenshots/progress.jpg) |

Click an image to see it at full size.

## What your website includes

- Four independent optional daily practice slots (5–10, 10–15, 20–25, 45–60 minutes by default) on selected practice days. No backlog, penalties or rest-day notifications.
- Adaptive task selection based on your approved priorities, real projects, and observed evidence.
- 10–15 daily games (interactive, no per-click LLM calls), plus a canonical glossary with optional distinct mnemonic art.
- Coaching with no spoilers, focused hints, and completion based on actual criteria. Text, code, voice, files or images where the host supports them.
- Compact evidence-grounded progress: independent work, hints, explanations, recognition and reported skills distinguished; no numerical overall grade.
- Six design themes, custom colors, separate website and learning languages, RTL/LTR support through a generated language pack, mobile-friendly UI, import/export.
- The owner keeps their own data and pinned source. Existing sites never automatically change rules or upgrade.

**Your site belongs to you.** Use the existing subscription and its available tools and allowance. New sites use the latest tested builder when available; sites that already exist never update automatically.

## Need help?

| Problem | What to do |
| --- | --- |
| The assistant cannot open the GitHub link. | Use [method 3: attach the package](#3-attach-the-ready-made-package-if-the-ai-cannot-read-github). |
| No Skills menu. | Use method 1. Skills installation is optional. |
| The assistant asks for an API key. | Tell it to use your existing account and available tools, or offer a manual/local alternative. |
| No website appears after installing the skill. | Open a new chat and send the request from method 4. |
| Your account cannot create or schedule a private site. | Ask for a working local site or on-demand task creation and import/export. |

## Advanced installation (optional)

Only use these if the simple methods do not meet your needs.

<details>
<summary><strong>Install the complete skill suite using GitHub CLI</strong></summary>

Install or update [GitHub CLI](https://cli.github.com/) and check whether the preview `gh skill` command is available:

```sh
gh skill install --help
```

Copy only the command for your own agent.

**Codex**

```sh
gh skill install tamarLevanoni/career-practice-studio --all --agent codex --scope user
```

**Claude Code**

```sh
gh skill install tamarLevanoni/career-practice-studio --all --agent claude-code --scope user
```

**Gemini CLI**

```sh
gh skill install tamarLevanoni/career-practice-studio --all --agent gemini-cli --scope user
```

**Cursor**

```sh
gh skill install tamarLevanoni/career-practice-studio --all --agent cursor --scope user
```

**VS Code / GitHub Copilot**

```sh
gh skill install tamarLevanoni/career-practice-studio --all --agent github-copilot --scope user
```

After installation, start a new session in a separate private workspace and send the request from method 4. Check the [other supported agent identifiers](https://cli.github.com/manual/gh_skill_install) if necessary.

</details>

<details>
<summary><strong>Manual install, account setup, or missing capabilities</strong></summary>

Read the [complete platform-specific installation guide](docs/install.md) for native skill installation, GitHub connections, manual folder installation, account-based login, model selection, and troubleshooting. The [full universal bootstrap prompt](prompts/bootstrap.md) is also available if the short prompts need more detail.

</details>

<details>
<summary><strong>Agent architecture, versioning and developer notes</strong></summary>

## How the agent works

The [primary agent](agents/career-practice-agent.md) orchestrates real host tools and specialist skills. It delegates independent work to subagents where available and runs the same steps sequentially otherwise. Only the orchestrator integrates and validates before saving user data.

- [Launcher skill](skills/career-practice-studio/SKILL.md) — starts the workflow.
- [Onboarding](skills/career-practice-onboarding/SKILL.md) — learns your goals and preferences; no fixed subject or mandatory résumé.
- [Build](skills/career-practice-build/SKILL.md) — creates an independent site and checks actual host capabilities.
- [Planning](skills/career-practice-planning/SKILL.md) — creates adaptive daily tasks.
- [Coach](skills/career-practice-coach/SKILL.md) — gives guided feedback, one question or hint at a time.
- [Progress](skills/career-practice-progress/SKILL.md) — summarizes demonstrated abilities and gaps compactly.
- [Games](skills/career-practice-games/SKILL.md) — generates short interactive recognition and practice exercises.
- [Glossary](skills/career-practice-glossary/SKILL.md) — maintains distinct concepts and optional illustrations.
- [Validation](skills/career-practice-validation/SKILL.md) — independently checks source, behaviors, privacy and actual results.

The user chooses the platform and model within the host's available options. The agent can choose equivalent native tools when a platform's implementation differs. It does not invent tools, subagents, capabilities, links or unsupported automations.

## Version updates

GitHub is the only required distribution service. A new site resolves the newest tested revision on GitHub, pins its exact commit SHA, and copies the agent, skills, rules and necessary files. A new build can pick newer source; **an existing site always keeps its frozen version**, even if the installed builder is updated later. Explicit migration requires the owner to request it, a backup, and compatibility checks.

GitHub Actions tests each main-branch change and builds a portable package with read-only repository access. For each new site, the launcher resolves the newest CI-passing revision, even if its installed copy is older. The direct-download ZIP is a reviewed installation snapshot with a source manifest and SHA-256 file hashes; the maintainer can refresh that ZIP when updating the launcher itself. When internet access prevents checking the latest release, the agent discloses the bundled snapshot's actual version rather than pretending it is current.

## Developer quick start

Node.js 22+ (24 recommended), no provider keys or npm dependencies.

```sh
npm test
npm run check
npm run build:template
npm run build:skill
npm run preview
```

Open the local URL printed by the preview command. The template is a local-first fallback, not an always-running server. `dist/skill/career-practice-studio.zip` is the conventional single-folder upload package with the launcher, agent, specialists and public snapshot. Never put personal data in Git.

## Project files

- [Build blueprint](docs/blueprint.md), [onboarding](docs/onboarding.md), [validation](docs/validation.md) and [platform installation](docs/install.md).
- [ChatGPT adapter](adapters/chatgpt.md), [Claude adapter](adapters/claude.md), [generic adapter](adapters/generic.md).
- `agents/` and `skills/`: portable orchestration and specialist instructions.
- `packages/core/`: authoritative learning rules, JSON schemas, themes, deterministic reducers.
- `templates/personal/`: working standalone local-first starter.
- `apps/mcp-server/`: optional, retained read-only distribution transport. No new hosting or remote connector is required. See its [developer guide](apps/mcp-server/README.md) if you choose to operate one.
- [Release notes](RELEASE-NOTES.md).

This is a small public distribution project. Native provider features are not guaranteed across accounts or platforms: use the actual environment, check documentation when uncertain, and verify before claiming a site or automation works.

</details>
