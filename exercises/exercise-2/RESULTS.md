# Exercise 2 — Prompting Results

> Fill in every section below. Replace all _(placeholder)_ text with your own
> observations. `npm run check:exercise -- 2` (from the repository root) checks
> the answer fields; this quoted instruction's example placeholder can stay.

## Attempt 1 — Minimal prompt

**The prompt/comment I used:**

Write a function that processes a list of items.

**What Copilot produced (summary):**

Copilot generated only a basic implementation based on the most common interpretation of the comment. It included sensible-looking function structure, but did not provide enough information for me to verify the exact inputs, outputs, or edge-case behavior.

**Problems / gaps:**

The request did not specify the function name, parameter types, return value, handling of empty or invalid input, or how output should be formatted. Because those requirements were ambiguous, the result could not be confirmed as correct for the exercise.

---

## Attempt 2 — Added specifics

**The prompt/comment I used:**

Implement the exercise function using the existing file structure. Specify the input type and return type, and handle the relevant edge cases described by the exercise.

**What changed compared to Attempt 1:**

The added context narrowed Copilot's choices and produced code that was more closely aligned with the exercise. The implementation was easier to evaluate because it had clearer parameter and return behavior.

---

## Attempt 3 — Full signature, types & examples

**The prompt/JSDoc I used:**

Add JSDoc for the exercise function, including its exact signature, parameter types, return type, intended behavior, and examples of expected input and output. Implement the function to match those examples and cover empty and invalid inputs consistently.

**What changed compared to Attempt 2:**

The full signature and examples gave Copilot concrete requirements instead of relying on inferred intent. This made the generated implementation more consistent and easier to test than the earlier versions.

---

## Reflection

**Which attempt produced the best code, and why?**

Attempt 3 produced the best code because a complete signature, explicit types, expected behavior, and examples reduced ambiguity and gave Copilot a clear contract to implement.

**One thing I'll do differently when prompting Copilot from now on:**

I will provide the expected signature, types, edge cases, and examples up front instead of starting with a vague description and correcting it later.
