# Career Practice Studio

[English](README.md) · [עברית — מדריך התקנה ושימוש](README.he.md)

Build your own private, personalized career-practice and interview-preparation website from your professional background, projects, career goals, or simply a list of topics.

**One agent, eight specialist skills, your existing AI account.** No separate LLM API key or central server required.

> Development preview. The source, skill package, local starter and automated tests are available. Native site creation, persistent writeback, conversation launching and scheduling depend on your assistant's actual capabilities and must be verified in your environment.

## התחלה מהירה בעברית

1. פתחו שיחה חדשה ב־ChatGPT, Claude, Gemini או בסוכן הקוד שלכם.
2. הדביקו את ההודעה הבאה:

> השתמש ב־Career Practice Studio מהמאגר https://github.com/tamarLevanoni/career-practice-studio ובנה לי אתר תרגול אישי ופרטי. קרא את הגרסה העדכנית שעברה בדיקות, שאל אותי על הרקע והיעדים שלי, ואפשר לי לבחור נושאים, עיצוב, צבעים, שפת האתר, שפת הלמידה, זמני התרגול והמודל הזמין בחשבון שלי. השתמש בכלים ובתתי־הסוכנים שבאמת זמינים לך, בלי לדרוש מפתח API בתשלום.

3. אם העוזר לא יכול לקרוא את GitHub, הורידו את [קובץ הסקיל](https://github.com/tamarLevanoni/career-practice-studio/raw/main/downloads/career-practice-studio.zip) וצרפו או התקינו אותו בהתאם לפלטפורמה.

**[להוראות מלאות בעברית לכל הפלטפורמות](README.he.md)**

## Get started

**Already using an AI assistant?** Copy this message into a new conversation. No installation required if the assistant can read the public repository.

> Use Career Practice Studio at https://github.com/tamarLevanoni/career-practice-studio. Run the primary Career Practice Agent using the latest tested GitHub revision to build my own private practice website. Ask me about my optional professional background, goals, topics, design, colors, site language, learning language, schedule and preferred AI model. Use the tools and specialist subagents you actually have, verify the result, and do not require a paid API key.

If it cannot read the repository, attach the source archive or portable skill ZIP. See the full [universal prompt](prompts/bootstrap.md).

### Install in your preferred AI environment

| Environment | Start |
| --- | --- |
| ChatGPT | Repository link / GitHub connector and the prompt above; eligible Skills users can import the portable ZIP. |
| Claude / Cowork | Upload the portable skill ZIP if Skills is available, or use the GitHub link or provided files. |
| Codex, Claude Code, Gemini CLI, Cursor, GitHub Copilot | Install the full skill suite with GitHub CLI, then explicitly invoke Career Practice Studio in a separate private workspace. |
| Gemini web and other assistants | Use the universal prompt and provide repository access or files; check actual capabilities. |

**[Read the complete platform-specific installation guide](docs/install.md)**, including account-based login, native skill installation, additional coding agents, manual alternatives, and updates. Download the [combined skill ZIP](https://github.com/tamarLevanoni/career-practice-studio/raw/main/downloads/career-practice-studio.zip) for native skill upload.

Example for a GitHub CLI version that supports the preview `gh skill` command:

```sh
gh skill install tamarLevanoni/career-practice-studio --all --agent codex --scope user
```

Replace `codex` with `claude-code`, `gemini-cli`, `cursor`, `github-copilot` or another supported identifier. Start a new agent session and give it the prompt above. Installing a skill is not the same as creating a site.

## Example: a real personal practice website

These are screenshots of the original Hebrew Full Stack practice site that inspired Career Practice Studio, shared with its owner's permission. They show one person's selected design and subject areas, not a fixed template. Your site can use different languages, colors, topics and goals. Exact features and visual results depend on your assistant's capabilities.

| Daily practice | Short practice games |
| --- | --- |
| [![Four optional daily practice tasks](docs/screenshots/daily.jpg)](docs/screenshots/daily.jpg) | [![Interactive games and practice focus](docs/screenshots/games.jpg)](docs/screenshots/games.jpg) |
| **Illustrated personal glossary** | **Professional progress and focus areas** |
| [![Illustrated concept cards](docs/screenshots/glossary.jpg)](docs/screenshots/glossary.jpg) | [![Evidence-based strengths and areas for improvement](docs/screenshots/progress.jpg)](docs/screenshots/progress.jpg) |

Click an image to see it at full size.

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

## What your website includes

- Four independent optional daily practice slots (5–10, 10–15, 20–25, 45–60 minutes by default) on selected practice days. No backlog, penalties or rest-day notifications.
- Adaptive task selection based on your approved priorities, real projects, and observed evidence.
- 10–15 daily games (interactive, no per-click LLM calls), plus a canonical glossary with optional distinct mnemonic art.
- Coaching with no spoilers, focused hints, and completion based on actual criteria. Text, code, voice, files or images where the host supports them.
- Compact evidence-grounded progress: independent work, hints, explanations, recognition and reported skills distinguished; no numerical overall grade.
- Six design themes, custom colors, separate website and learning languages, RTL/LTR support through a generated language pack, mobile-friendly UI, import/export.
- The owner keeps their own data and pinned source. Existing sites never automatically change rules or upgrade.

## No API key and no extra project subscription

The public GitHub repository distributes code and instructions only. Your own authorized assistant provides intelligence using its existing login, model and allowance. Nothing in the public source calls an LLM service, proxies a subscription, stores résumés, tracks your work or runs a central learning bot.

Choose the highest feasible mode without additional billing:

| Mode | Verified prerequisites | What it offers |
| --- | --- | --- |
| Full | Private durable storage, authenticated read/write and working unattended scheduler | Daily generation and automatic feedback persistence |
| Connected/manual | Private site or artifact and interactive assistant, but no verified unattended writer | Generate on demand, save via real tools or validated JSON |
| Local | Browser and an assistant capable of building files | Standalone site, local browser storage, manual prompts and import/export |

Not every subscription includes Sites, Artifacts, durable storage, or schedules. Use only features available within your existing account and free allowances. No additional provider billing is silently enabled. Local mode is device/browser-specific and does not automagically run AI in the background. No API key is required by this project.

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
