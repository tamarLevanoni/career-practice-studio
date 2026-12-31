# Career Practice Studio

**[עברית — התחלה מהירה](README.he.md)** · English

Create your own private website for career practice, learning, and interview preparation. Bring a résumé, a project, a list of topics, or just a goal — the AI builds a learning space around you.

**Use the AI account you already have. No separate API key, server, or installation is required to try it.**

## What your website includes

- Daily practice tasks of different lengths (5–60 minutes), adapted to what you want to learn and how much time you have. No penalties or missed-task backlog.
- Up-to-date interview preparation: when web search is available, exercises also draw on recent relevant job postings, current hiring requirements, and documented interview questions and experiences, with sources and dates.
- Guided AI practice: get feedback and hints without seeing the solution too early.
- Short games, quizzes, and review exercises.
- A personal glossary with short explanations and optional illustrations.
- An overview of your strengths, areas to improve, and learning history.
- Your choice of design, colors, website language, learning language, practice days, topics, and available AI model.

## Example: a real personal practice website

These are screenshots of the original Hebrew Full Stack practice site that inspired Career Practice Studio, shared with its owner's permission. They show one person's selected design and subject areas, not a fixed template. Your site can use different languages, colors, topics and goals. Exact features and visual results depend on your assistant's capabilities.

| Daily practice | Short practice games |
| --- | --- |
| [![Four optional daily practice tasks](docs/screenshots/daily.jpg)](docs/screenshots/daily.jpg) | [![Interactive games and practice focus](docs/screenshots/games.jpg)](docs/screenshots/games.jpg) |
| **Illustrated personal glossary** | **Professional progress and focus areas** |
| [![Illustrated concept cards](docs/screenshots/glossary.jpg)](docs/screenshots/glossary.jpg) | [![Evidence-based strengths and areas for improvement](docs/screenshots/progress.jpg)](docs/screenshots/progress.jpg) |

Click an image to see it at full size.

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

## Make the site your own — even after it's built

You can keep customizing your site as your needs change. Return to the conversation or coding workspace where your site was built (or provide the existing site and its editable source to your assistant). Ask in your own words: change the design, adjust task lengths or frequency, change the topics and their priorities, add a game or a new page, or change the website or learning language.

For example, copy this message and replace the example preferences with your own:

```text
Customize my existing practice website. Give it a cleaner design with blue
and green colors, add more practice in the topics I find difficult, and make
the daily tasks shorter. Keep all my past practice, feedback and progress.
Ask me if any preference is unclear, and verify the changes before saving.
Do not create a new site or replace its original learning rules.
```

Your assistant uses the tools actually available to edit the site. If direct editing is not supported, work with the existing local project or ask for a manual update. Keep the site private, and never publish your résumé or practice data to the public source repository.

**Your existing site stays yours:** new builder releases do not automatically alter it. You can change personal preferences or request specific improvements without losing your practice history.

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
<summary><strong>Install for coding tools using GitHub CLI</strong></summary>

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
