# Project conventions

A Traditional Chinese, text-based emperor-raising web game, built through an agent pipeline.

## Game rules
- The game's title, characters, text, art, music and levels must be original, and must not be copied from any existing game.
- Never name an existing game anywhere in this repo, including docs, issues and agent instructions.
- Player-facing text is Traditional Chinese.

## Modules
| Module | Owns | May depend on |
|---|---|---|
| `packages/core` | Game state and rules. No DOM. Seeded randomness only, so tests are deterministic. | nothing |
| `packages/content` | Chinese text and event data | `core` |
| `packages/web` | Vite UI | `core`, `content` |

Read `docs/architecture.md`, and the `ARCHITECTURE.md` and `USE_CASES.md` of each module you touch, before changing it.

## Specs and tests
- The spec is the architecture docs (structure) plus each module's `USE_CASES.md` (behaviour). Exact values live only in code. See "What goes where" in `docs/architecture.md`. Diagrams are Mermaid.
- Use case IDs are `UC-<MODULE>-NNN`, defined only in `USE_CASES.md` files. A use case marked `implemented` must be referenced by a test name or comment.
- Keep use cases short. A use case with more than one rule is split into sub-cases, one bullet each: `- **UC-CORE-004a 賦閑:** one rule, in one or two short sentences.` Split further rather than write a long one. A sub-case has its parent's status unless it says `(planned)` after the bold part. Once a use case is split, tests reference its sub-cases instead of the parent.
- Run `npm run verify` and `node .agent/scripts/check-ids.mjs` before calling work complete. The ID check needs `npm ci --prefix .agent` once.
- When a change adds or changes a screen, list it in `packages/web/screenshots.json`. The pipeline photographs those screens for review.

## Pipeline
See `docs/harness/operations.md`. Agents must not change this file, `.github/`, `.claude/`, or `.agent/` other than `.agent/plans/`. Rules reviewers enforce are in `.agent/project-rules.md`; planning rules in `.agent/plan-rules.md`.

<!-- specwright -->
## Agent pipeline
Issues labelled `ready-for-agent` are planned, built and reviewed by the pipeline. `.agent/config.yml` describes this repo's modules, spec docs, core paths and commands; `docs/harness/spec.md` the spec format; `docs/harness/operations.md` how to work with it.
<!-- /specwright -->

## Agent skills

### Issue tracker

Issues live in GitHub Issues for this repo, used through the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Default labels: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. `ready-for-agent` also queues the issue for the pipeline. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one root `GLOSSARY.md` and `docs/adr/`. See `docs/agents/domain.md`.
