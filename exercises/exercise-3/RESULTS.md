# Exercise 3 — Model Bake-off Results

> Fill in every section. Replace all _(placeholder)_ text with your own
> observations. `npm run check:exercise -- 3` (from the repository root) checks
> the answer fields; this quoted instruction's example placeholder can stay.
> You must run and compare the models yourself; the check cannot observe that.

**The task:** generate a Playwright login test + page object for the sample
app, three times, using three different model tiers via the **model picker**.

Valid demo credentials: `standard_user` / `secret_sauce`

---

## Run 1 — Auto

- **Model shown in picker:** copilot fusion auto
- **Time to a working test:** 16 seconds, from 11:37:34 to 11:37:50.
- **Correctness / rework needed:** Both Playwright tests and the type-check passed. No code rework was needed.
- **Notes:** nothign to really note at this point, it was pretty fast.

## Run 2 — Fast / lightweight model

- **Model used:** Claude Haiku
- **Time to a working test:** 9 seconds
- **Correctness / rework needed:** 9 seconds
- **Notes:** certianly faster and much lower credits

## Run 3 — Reasoning model

- **Model used:** Claude Opus
- **Time to a working test:** 16 seconds
- **Correctness / rework needed:** none
- **Notes:** longer and more credits

---

## Verdict

**Which tier would you reach for day-to-day, and why?**

it depends on the task, in this case the required task was pretty simple so something like haiku is obvioulsy fine.

**When is it worth stepping up to a reasoning model?**

id say when the project gets larger eg with methods that need to call from different page classes etc.
