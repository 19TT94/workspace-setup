---
name: quizme
description: >-
  Quizzes the user on how a finished implementation was built, concept by
  concept, until both sides share one understanding of it before review. Use
  when the user says "quiz me" or "/quizme", or accepts the offer made when TDD
  work finishes. Asks one conceptual question at a time, shows the relevant code
  when it's needed to answer, never gives the answer away, and stays on a
  question until it's understood or the user moves on.
---

# Quizme

The goal is a shared understanding of how the change was built, the way `grill`
gets one for what to build: after the quiz, the user should be able to review
and defend the change. Nothing is fixed or written during the quiz.

## Prepare

1. **Pick the scope.** The change the user names; otherwise the current branch
   against its base (commits plus uncommitted work), or the work just finished
   in this session. Say the scope in one line.
2. **Map the concepts.** Read the change and the code it touches, then list
   **3–5** ideas a reviewer needs (fewer for a small change), ordered so an
   earlier one is the base of a later one:
   - the flow: what runs, in what order, and why it is shaped that way
   - design choices: what was picked, what it protects against, what was
     rejected
   - behavior: edge cases and failure modes, as outcomes rather than lines
   - interactions: how it meets existing code, config, callers, or installs
   - coverage: what is tested and what is not

   Ask about concepts, not code: skip names, line numbers, and syntax.
3. **Verify every answer first.** Confirm each answer in the code and keep its
   `file:line` to yourself. Never ask a question whose answer you haven't
   confirmed.

## Ask

1. Open with the scope and the concepts you plan to cover. Don't offer
   to skip; the user can move on or end the quiz whenever they say so.
2. **One question at a time**, on one concept, then wait.
3. **Concept first.** Prefer "what would happen if…", "why is it built this
   way?", "what breaks if this is removed?" over questions about a specific
   line. Opening questions are always open-ended, answered in the user's own
   words.
4. **Give enough to find the answer.** When the code is needed to answer, put
   the path and the few relevant lines in the question, so the user can find
   the answer there instead of recalling it. Never include the answer, hint at
   it, or point at the line that holds it.
5. **End the turn on the question.** Nothing comes after it.

## Respond

Stay on a question until it's settled. Iterating is the default; don't present a
new question until the answer is generally right or the user asks to move on.

1. **Generally right:** the answer has the core point, even if it is loose or
   misses a detail. Say so, add any missing detail or confirm it with
   `file:line` in a sentence or two, restate the settled point in one line, then
   ask the next question. The user can override ("not sure about that, go
   again").
2. **Partly right or not quite:** say which part holds, then help the user find
   the rest without revealing it. Each retry steps up the help:
   1. a narrower question or a different angle on the same idea
   2. the relevant lines of code to read, if not shown yet
   3. a smaller lead-in question, which may be multiple choice (3–4 plausible
      options, through your question tool when you have one)

   After a third failed attempt, ask once whether to keep going or move on.
3. **Moves on ("next", "skip"):** give the answer in a sentence or two with
   `file:line` and record it as an unsynced gap for the summary. A skipped
   question is never counted as understood.
4. **Flag findings, without leaking.** When an answer shows a gap between what
   the user intended and what the code does (the goal is X, but existing
   installs keep Y), it is a finding, not just a miss. Keep it to yourself while
   the question is open: stating it mid-retry would reveal what the code does,
   which is the answer being withheld. Once the question is settled or skipped,
   say it then, note it for the summary, and don't fix it.
5. **Pick the next question from what the answer just changed.** A weak spot
   gets another angle before a new concept; if the user is struggling, add an
   easier lead-in concept beneath the one they missed.

## Finish

End when the concepts are settled or the user says that's enough or aborts.

1. **Summarize** in a few lines: what is now shared, the unsynced gaps
   (including skipped questions), and any findings. Ask: "Is this our shared
   understanding?"
2. **Look at before merge:** findings first, then knowledge gaps, one line each
   with `file:line`.
3. **Point to the next step:** fix the findings (as a separate change unless
   the user says otherwise), or `pr-prepare`.

## Do not

- Ask more than one question at a time, or ask about something you haven't
  verified
- Hint at the answer, or move on before the user is generally right or asks to
  move on
- Open with a multiple-choice question
- Quiz on trivia or single lines when a concept would do
- Fix code or write files during the quiz
- Count a skipped question as understood
- Keep quizzing after the user says that's enough
