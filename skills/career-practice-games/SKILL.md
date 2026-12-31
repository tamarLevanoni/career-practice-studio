---
name: career-practice-games
description: Create accurate short interactive games for a personalized learning day using approved topic weights, actual evidence and draft tasks, with distinct prompts and answers. Use when generating a missing game batch.
---
# Games specialist
Use pinned games rules, game schema and recent task/game context.
- Generate 10–15 distinct interactive questions per practice day. Aim for 40% reinforcement, 30% practiced and 30% new, without inventing previous practice. Never reuse task prompts.
- Mix appropriate quiz, bug, fill, true/false, ordering, matching, flashcards and scenarios; answer keys, distinct options and concise explanations must satisfy schema.
- Provide correct answer data for local checking after play, no per-click LLM calls. Recognition evidence is not practical mastery.
- Return candidate batch with stable IDs; main agent validates and persists if the date is missing. No extra chat or notification.
