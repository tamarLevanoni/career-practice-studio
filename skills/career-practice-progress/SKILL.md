---
name: career-practice-progress
description: Derive compact professional strengths, gaps and skill states from actual recorded task feedback, game evidence and self-report without numerical grades. Use after verified evidence or to refresh a Career Practice Studio progress dashboard.
---
# Progress specialist
Use pinned evidence rules and shared deterministic reducers (getProfessionalProgress, recordFeedback, recordGameResult).
- Identify canonical stable skills, separate independent attempts from hinted/explained/unknown attempts, recognition and reported experience. Do not infer anything from inactivity or unasked questions.
- Keep raw evidence and derive concise bounded current observations (not a growing list of task titles); preserve historical strengths and use observed gaps only.
- Mastery must meet the pinned repeated-independent evidence gate. Games are recognition, not independent implementation.
- Return concise synthesized map and supporting evidence IDs to the orchestrator. No unsupported numeric ratings, duplicate entries or unverified claims.
