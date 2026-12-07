# Architecture

## Module dependencies
```mermaid
graph LR
  web --> content
  web --> core
  content --> core
```

## Data flow
```mermaid
flowchart LR
  Player -->|choice| web
  web -->|action, region data, name pool, building data and 名妃 data at game start, 名臣 data and name pool on 舉薦 and 開科取士, region data and 軍團 name pool on 組建軍團 and 調兵遣將| core
  content -->|text, events, region data, nations, name pool, 名臣 data, building data, 名妃 data and 軍團 name pool| web
  core -->|new state| web
```

## Use cases
Each module lists its use cases in its own `USE_CASES.md`: `packages/core/USE_CASES.md`, `packages/content/USE_CASES.md` and `packages/web/USE_CASES.md`.

## What goes where
| File | Holds | Changes |
|---|---|---|
| `docs/architecture.md`, `packages/*/ARCHITECTURE.md` | Structure: module boundaries, dependencies, data flow, state shape, public interfaces, shared patterns | Rarely. These are core paths. |
| `packages/*/USE_CASES.md` | Behaviour: what each use case does, as a player or caller sees it, with its ID and status | With most issues |
| Code | Exact values: numbers, balance, colours, sizes, wording, element IDs | Freely |

Docs never repeat a value that lives in code. They name where it lives instead, such as `BALANCE.upkeep`.
