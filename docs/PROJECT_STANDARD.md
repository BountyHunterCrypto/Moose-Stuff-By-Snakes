# Project Standard

The checklist for what "full detail" means for every project in this repo. A project entry is not done until every item below is covered (or explicitly marked as not applicable, with a reason).

---

## Required files

| File | Must answer |
| --- | --- |
| `README.md` | What is this, why does it exist, who is it for, what state is it in, how do I start in 30 seconds? |
| `POSSIBILITIES.md` | What can this become? Every use case, feature, extension, integration, monetization path, and risk. |
| `HOW-IT-WORKS.md` | How does it technically work? Architecture, components, data flow, dependencies, constraints. |
| `STEP-BY-STEP.md` | Exactly how do I set it up, run it, use it, test it, fix it, and ship it? |

---

## `README.md` checklist

- [ ] One-paragraph plain-English summary (no jargon in the first sentence)
- [ ] The problem it solves / why it exists
- [ ] Who it's for (audience)
- [ ] Status badge from the legend in the root README
- [ ] At-a-glance facts: stack, platform, cost to run, time to set up, difficulty
- [ ] 30-second quick start (the shortest path to seeing it work)
- [ ] Links to the other three docs
- [ ] Open questions / known gaps

## `POSSIBILITIES.md` checklist

- [ ] Core use cases (what it does today or is meant to do first)
- [ ] Feature ideas, grouped (must-have / nice-to-have / moonshot)
- [ ] Extensions and integrations (other tools, APIs, platforms)
- [ ] Monetization or value paths (if relevant) — with realistic expectations
- [ ] Audience / distribution channels (where the people who'd want this hang out)
- [ ] Effort vs. value table so priorities are obvious
- [ ] Risks, constraints, and things that could kill it

## `HOW-IT-WORKS.md` checklist

- [ ] High-level architecture (text diagram is fine)
- [ ] Components and what each one is responsible for
- [ ] Data flow: inputs → processing → outputs
- [ ] Dependencies and why each is needed
- [ ] Key files and folder layout (annotated)
- [ ] Configuration and secrets (what's configurable, what must stay private)
- [ ] Design decisions and trade-offs
- [ ] Limitations and known issues

## `STEP-BY-STEP.md` checklist

- [ ] Prerequisites with install commands and version numbers
- [ ] Step-by-step setup, numbered, copy-pasteable, with the working directory noted
- [ ] Configuration walkthrough (every config option explained)
- [ ] How to run it and confirm it works
- [ ] How to use each feature, with examples
- [ ] Testing checklist
- [ ] Troubleshooting table: symptom → cause → fix
- [ ] How to update / maintain / publish it

---

## Quality bar

- Someone with zero context can follow it start to finish.
- No dead links, no missing files, no "coming soon" in a shipped project.
- Every command has been run or is marked as unverified.
- Screenshots/diagrams live in the project's `assets/` folder and are referenced with relative paths.
