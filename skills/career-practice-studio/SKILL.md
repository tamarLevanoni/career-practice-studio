---
name: career-practice-studio
description: Launch the Career Practice Agent to build and maintain a private personalized learning, career practice, or interview preparation website from a resume, projects, goals, or topic list using the user's existing AI account. Use when the user asks to start Career Practice Studio, build a learning dashboard, or help maintain its pinned workspace; orchestrate the specialist skills and real host tools, including subagents when supported.
---

# Career Practice Studio

Run the **Career Practice Agent**, a single orchestrator with specialist skills and host-native tools. No custom remote MCP, LLM API key, paid infrastructure or fixed profession is required.

Canonical public source: https://github.com/tamarLevanoni/career-practice-studio

1. Determine whether the user is creating a new workspace or operating an existing one. Never overwrite a private project or change its version automatically.
2. For a new workspace, resolve the approved public GitHub revision (prefer the newest CI-passing default branch revision, or a user-selected reviewed release), pin the exact commit. Read the agent definition at `agents/career-practice-agent.md`, the skill registry, core rules/schemas/themes, onboarding, blueprint, validation, matching adapter and necessary template files from that same revision. GitHub connector, Git, existing file access, or public pinned URLs are acceptable. The optional cloud ZIP can contain `references/agent.md`, `references/skills/` and a public snapshot for offline use; check its manifest, and disclose if newer source cannot be retrieved. Do not guess when access fails.
3. For an existing workspace, load the **private pinned agent, skills and rules** from that workspace instead. No refresh from GitHub during daily practice, coaching or scheduling.
4. Execute the agent's routing plan, use real observed host tools, and ask the learner only for missing information. Explicitly ask for website interface language and learning language, color/style, platform/model, schedule and goals. Never require a CV; allow projects, a goal, or a simple topics list.
5. Delegate independent tasks to specialist subagents when real host support exists. The orchestrator integrates, validates and owns data writes; otherwise run the specialist skills sequentially. Follow the exact tool boundaries in the agent definition.
6. Return a verified private site or working local fallback. Do not fabricate a link, scheduler, private writer, subagent result or model access. No public posting, credentials or learner data in GitHub, and no extra paid LLM call.
