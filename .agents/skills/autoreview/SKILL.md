---

name: autoreview
description: Review a branch, PR, commit, or uncommitted work in component-marketplace along two separate axes, Standards (does it follow this repo's rules?) and Spec (does it do what the issue asked?). Use when the user asks for a code review, or for a check of whether a change matches its issue.
---

# Auto Review

Review one change on two axes and report them side by side:

- **Standards**: does the code follow this repo's rules and avoid the bugs it has had before?
- **Spec**: does the code do what the issue asked, all of it, and nothing else?

Keep the axes apart. Clean code can build the wrong thing, and the right feature can break a rule. One merged list lets a pass on one axis hide a failure on the other.

## 1. Pin the scope

```bash
git fetch origin main
.agents/skills/autoreview/scripts/autoreview.sh --mode branch --base origin/main --skip-proof
```

| Mode     | Scope                                                                                       |
| -------- | ------------------------------------------------------------------------------------------- |
| `local`  | Uncommitted work and untracked files. Add `--base <ref>` to include the commits ahead of it |
| `branch` | Commits since the merge base with `--base`. Leaves out uncommitted work                     |
| `commit` | One commit, `--commit <ref>`                                                                |
| `auto`   | `local` when the working tree is dirty, otherwise `branch`                                  |

An empty diff or a ref that does not resolve ends the review here. Say so.

Without `--skip-proof` the script also runs `bun run verify`. Skip it when CI is green on the exact commit under review. On a red build, fix the build first.

## 2. Find the sources

- **Spec**: the issue named in the commits or PR (`Closes #n`, `Refs #n`), then an RFC in `docs/rfcs/`, then what the user wrote. Read the issue's comments too, because scope often changes there. With no source, report "no spec found" and review Standards only. Do not invent requirements.
- **Standards**: root `AGENTS.md`, `docs/ENGINEERING.md`, the `AGENTS.md` of every directory the diff touches, and [CHECKLIST.md](CHECKLIST.md).

## 3. Review each axis

Finish one axis before you start the other. If the user asked for subagents, give each axis its own, with a fresh context, the diff range, and only the sources of that axis.

**Spec**: go through the acceptance criteria one by one. For each, name the code and the test that prove it, or mark it UNVERIFIED. Then list:

- requirements that are missing or partial;
- behavior nobody asked for;
- requirements that look done but work wrongly.

Quote the line of the issue each finding is about.

**Standards**: for each finding, cite the rule (file and section) or the checklist entry. Leave out what a gate already checks: formatting, imports, types, duplication. A matter of taste without a written rule is P3.

## 4. Check every finding

Read the surrounding code and the real callers before you report. A finding needs a file, a line, and a way it fails: this input, this wrong result. Drop what you cannot explain that way.

| Level | Meaning                                                                     | Action                       |
| ----- | --------------------------------------------------------------------------- | ---------------------------- |
| P0    | Breaks behavior, leaks data or secrets, loses data, or misses a requirement | Fix before merge             |
| P1    | Real bug that does not stop this change from working                        | Fix if in scope, else record |
| P2    | Could become a bug later                                                    | Record                       |
| P3    | Style or taste                                                              | Record, never block on it    |

Report P0 and P1 by default, and the rest when the user asks for a deeper review.

## 5. Report

Use two headings, `## Standards` and `## Spec`, each ordered by level. Do not merge or re-rank across them. End with one line: the number of findings on each axis and the worst one on each.

A review request is not permission to change code. Fix findings only when the user asked for fixes or the change is your own. Fix at the cause, rerun the affected gate, and report bugs outside the scope instead of fixing them.

When a review misses a bug that is found later, lock it with a test or a rule in `scripts/verify-repo-rules.ts`. Add a checklist entry only when no machine can catch it.

Two-axis idea adapted from [mattpocock/skills](https://github.com/mattpocock/skills) `code-review` (MIT).
