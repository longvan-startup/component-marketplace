# Autoreview skill: maintenance notes

- [SKILL.md](SKILL.md) is the process, [CHECKLIST.md](CHECKLIST.md) the bug patterns, and [scripts/autoreview.sh](scripts/autoreview.sh) finds the diff and can run `bun run verify`. CI does not run any of them.
- Every checklist entry must be true of this repo today. Before you add one, check that the paths and names in it exist. Delete an entry when the code it describes is gone or a gate now catches it.
- Do not copy checklists from other repositories. The first version came from one, and described tables, folders and tools that this repo never had.
