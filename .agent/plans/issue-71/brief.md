# Brief: 與妃嬪互動 (interacting with consorts)

## Summary
Clicking a consort on the 後宮 screen opens her own screen, with her portrait, her details and four interactions that raise her 寵愛 or change her 位分. The rules cover every consort, so 選妃 needs no rework.

## Features
- Every 後宮 consort button opens her screen: portrait (a shared placeholder for now), 位分 and name, age and 寵愛. Opening and leaving are free.
- 閒談 and 侍寢 spend the current action point, 朝 included, then show the result screen, or the half-season summary at 夜.
- 賞賜 costs 國庫 and gives the biggest gain; changing her 位分 (up or down, at most one 皇后) is free. Each works once per consort per half-season.

## Risk
`medium`: a feature across all three modules touching core paths; the `Consort` and 名妃 schema changes are additive, and `takeAction`'s turn end moves into a shared helper with unchanged results.

## Decisions to review
- Values are 閒談 +2, 侍寢 +4 and 賞賜 +6 寵愛 (each ±1), with 賞賜 costing 20,000 兩, small beside the 500,000 starting 國庫.
- Interactions work only from the map, where the 後宮 is reached, not inside a palace or 宣政殿.
- 閒談 and 侍寢 reuse the action result screen, headed by the interaction's name, then her title and 「寵愛 +N」; the summary line reads like 「閒談（皇后 衛子夫）：寵愛 +2」.
- 賞賜 stays on her screen, its button reading 「賞賜（20,000 兩）」 and a line 「賞賜：寵愛 +N」 showing after use.
- Disabled choices are tagged 「本半季已賞賜」, 「國庫不足」, 「本半季已調整過位分」, and 「現居」 on her current 位分.
- The placeholder is an original plain SVG silhouette with alt text 「畫像未備」, and the portrait stacks above her details on narrow screens.

## Screenshots
- `harem` (changed description): the 後宮 list, with the 皇后 button now enabled.
- `consort`: her screen, with the placeholder portrait, title, age and 寵愛, the three interaction buttons and the 位分 list.
- `consort-gift`: after 賞賜, with higher 寵愛, lower 國庫 in the header, the gain line and 賞賜 disabled with its tag.
- `consort-rank`: after demoting the 皇后 to 妃, with the "already changed" line and the 位分 list disabled.
- `consort-visit`: the result screen after 閒談, naming 閒談, the 皇后 and the 寵愛 change.

## Use cases
**Added**
- `UC-CORE-002a` 閒談: raises her 寵愛 a little and spends the action point like an action, including the turn end.
- `UC-CORE-002b` 侍寢: the same, with a larger gain.
- `UC-CORE-002c` At 朝: allowed, and spends 朝, so there is no 早朝.
- `UC-CORE-002d` Variance: every gain is varied by the seed like actions, clamped to bounds, and the applied change is reported.
- `UC-CORE-002e` 賞賜: costs a fixed 國庫 sum, gives the largest gain, and uses no action point.
- `UC-CORE-002f` 賞賜 limit: once per consort per half-season, while 國庫 can pay.
- `UC-CORE-002g` Changing 位分: to any other 位分, once per consort per half-season, free, and 寵愛 unchanged.
- `UC-CORE-002h` 皇后 seat: promotion to 皇后 only when empty; the 皇后 can be demoted.
- `UC-CORE-002i` Rank check: tells whether a 位分 can be set now.
- `UC-CORE-002j` Interaction rejected: when the emperor is dead, the player is off the map, or the consort is unknown.
- `UC-CORE-002k` 賞賜 rejected: already given to her this half-season, or 國庫 can't pay.
- `UC-CORE-002l` 位分 change rejected: already changed this half-season, not a real 位分, her current one, or a taken 皇后 seat.
- `UC-CONTENT-006c` Portrait: a 名妃 entry may name a portrait; none does yet.
- `UC-WEB-024a` Opening: clicking a consort on the 後宮 opens her screen, at no cost.
- `UC-WEB-024b` Layout: portrait on the left; title, age and 寵愛 on the right; stacked on narrow screens.
- `UC-WEB-024c` Portrait: hers if she has one, otherwise the placeholder with alt text.
- `UC-WEB-024d` 閒談 and 侍寢: spend the action point and show the result, summary or ending.
- `UC-WEB-024e` After a visit: 繼續 returns to the map at the next action point.
- `UC-WEB-024f` 賞賜: shows its cost; using it stays on her screen with the new 寵愛 and 國庫.
- `UC-WEB-024g` 賞賜 unavailable: disabled, with a reason, once used this half-season or when 國庫 is short.
- `UC-WEB-024h` 位分 list: every 位分, highest first, her current one marked, disallowed ones disabled.
- `UC-WEB-024i` 位分 used: after a change this half-season, a line says so and the list is disabled.
- `UC-WEB-024j` Changing 位分: stays on her screen with her new title.
- `UC-WEB-024k` Back: returns to the 後宮, listing her under her new 位分.

**Changed**
- `UC-CORE-002` 與皇后互動 (one planned line) → 與妃嬪互動, split into the sub-cases above.
- `UC-CORE-028e` 寵愛 "doesn't change yet" → changes only through interactions, never at a turn end.
- `UC-WEB-023d` every consort button disabled → enabled, opening her screen.
- Content "Text rules": also require a name for each of 閒談 and 侍寢.

## Architecture
**Modules**
```mermaid
%%{init: {"themeCSS": "foreignObject { overflow: visible; }"}}%%
flowchart LR
  core["core"]:::changed
  content["content"]:::changed
  web["web"]:::changed
  content --> core
  web --> content
  web --> core
  classDef added fill:#d8f5d8,stroke:#2e7d32
  classDef changed fill:#fff1c2,stroke:#b7791f
  classDef removed fill:#fde2e2,stroke:#c62828,stroke-dasharray:5 5
```
Legend: green = new, amber = changed, red dashed = removed.
- `core`: consorts remember when they were last given a gift or changed 位分. Adds the four interaction rules, and turn-end code shared by actions and visits.
- `content`: 名妃 entries may name a portrait. Adds the interaction names and the consort screen's labels.
- `web`: adds the consort screen and a placeholder portrait. The result and summary screens can now report a visit.

**core**
```mermaid
%%{init: {"themeCSS": "foreignObject { overflow: visible; }"}}%%
flowchart LR
  CM["model/consorts.ts"]:::changed
  BAL["model/balance.ts"]:::changed
  ST["model/state.ts"]:::changed
  TURN["rules/turn.ts"]:::changed
  CR["rules/consorts.ts"]:::changed
  IDX["index.ts"]:::changed
  CM -->|"Consort, ConsortVisitId (changed)"| CR
  BAL -->|"favor gains, gift cost (new)"| CR
  CR -->|"spendActionPoint (new)"| TURN
  ST -->|"draws the 皇后"| CR
  CR -->|"interaction rules (new)"| IDX
  classDef added fill:#d8f5d8,stroke:#2e7d32
  classDef changed fill:#fff1c2,stroke:#b7791f
  classDef removed fill:#fde2e2,stroke:#c62828,stroke-dasharray:5 5
```
Legend: green = new, amber = changed, red dashed = removed.
- `model/consorts.ts`: `Consort` gains `giftedTurn` and `rankChangedTurn`. Adds the `CONSORT_VISIT_IDS` registry (閒談, 侍寢).
- `model/balance.ts`: `BALANCE.consorts` gains the 寵愛 gain per visit, the 賞賜 gain and the 賞賜 cost.
- `model/state.ts`: schema version goes up, and new consorts start with both new fields `null`.
- `rules/turn.ts`: the part of `takeAction` after effects are applied becomes `spendActionPoint`, which `takeAction` now calls.
- `rules/consorts.ts`: adds `visitConsort`, `bestowGift`, `canBestowGift`, `setConsortRank` and `canSetConsortRank`.
- `index.ts`: exports them and their types.

Design choices:
- "Used this half-season" is a stored `turn` per consort, compared with the current `turn`, matching `leviedTurn` and `recruitedTurn`, so nothing has to reset at turn end.
- 閒談 and 侍寢 share one rule with a visit ID, and their gains live in a `Record<ConsortVisitId, number>`, so a later visit type is one registry entry plus one value.
- The turn-end code is pulled out of `takeAction` into `spendActionPoint` rather than copied, so a visit's turn end can never drift from a palace action's.
- 寵愛 clamping reuses the existing stat clamp, now exported inside `core` as `clampStat`. It is not public.
- Each 寵愛 gain draws one number from `rngState` with the existing `randomInt`, exactly as an action does. A 位分 change draws none.
- `canBestowGift` and `canSetConsortRank` share their checks with the rules, so the screen's disabled states always match what the rule accepts.

**content**
```mermaid
%%{init: {"themeCSS": "foreignObject { overflow: visible; }"}}%%
flowchart LR
  SCH["schema.ts"]:::changed
  FC["famousConsorts.ts"]:::changed
  IDX["index.ts"]:::changed
  FCE["FamousConsortEntry"]:::added
  SCH --> FCE
  FCE -->|"types the list (new)"| FC
  SCH -->|"GameText, UiText (changed)"| IDX
  classDef added fill:#d8f5d8,stroke:#2e7d32
  classDef changed fill:#fff1c2,stroke:#b7791f
  classDef removed fill:#fde2e2,stroke:#c62828,stroke-dasharray:5 5
```
Legend: green = new, amber = changed, red dashed = removed.
- `schema.ts`: `GameText` gains `consortVisits`, and `famousConsorts` is typed `FamousConsortEntry`. `UiText` gains the consort screen labels.
- `famousConsorts.ts`: retyped. No entry gets a portrait yet.
- `index.ts`: adds the 閒談 and 侍寢 names and the new labels.
- `FamousConsortEntry`: `core`'s `ConsortData` plus an optional `portrait` key.

Design choices:
- `portrait` is a key, not an image, because `web` owns image assets. `content` only names the image, the same split as palace backgrounds and their alt text.
- 閒談 and 侍寢 names are keyed by `core`'s `ConsortVisitId`, so a missing name fails the type check, like every other registry.

**web**
```mermaid
%%{init: {"themeCSS": "foreignObject { overflow: visible; }"}}%%
flowchart LR
  SCR["screen.ts"]:::changed
  REN["render.ts"]:::changed
  MAIN["main.ts"]:::changed
  POR["consortPortraits.ts"]:::added
  SVG["assets/portrait-placeholder.svg"]:::added
  CSS["style.css"]:::changed
  SHOT["screenshots.json"]:::changed
  MAIN -->|"clicks (changed)"| SCR
  SCR -->|"Screen (changed)"| REN
  POR -->|"portrait URLs (new)"| MAIN
  SVG -->|"placeholder URL (new)"| MAIN
  MAIN -->|"ScreenImages (changed)"| REN
  CSS --> REN
  classDef added fill:#d8f5d8,stroke:#2e7d32
  classDef changed fill:#fff1c2,stroke:#b7791f
  classDef removed fill:#fde2e2,stroke:#c62828,stroke-dasharray:5 5
```
Legend: green = new, amber = changed, red dashed = removed.
- `screen.ts`: adds the `consort` screen and its transitions (open, close, visit, gift, 位分). `result` and `summary` now carry `act`, saying what spent the action point.
- `render.ts`: adds the consort screen. 後宮 buttons are enabled. Result and summary can show a visit.
- `main.ts`: wires the new buttons and passes the portrait images.
- `consortPortraits.ts`: maps portrait keys to imported images; empty for now.
- `assets/portrait-placeholder.svg`: the original placeholder portrait.
- `style.css`: the two-column layout, stacked on narrow screens.
- `screenshots.json`: four new scenarios and the updated 後宮 description.

Design choices:
- `result` and `summary` replace `actionId` with an `Act` union, not a parallel set of visit screens, so both kinds of act share one result screen and one summary.
- The consort screen holds only her ID and reads her from `state.consorts`, so it can't show stale data after a gift or 位分 change.
- `gifted` is UI state for the result line only, like `levy`'s `gained`.
- `CONSORT_PORTRAITS` is a plain `Record<string, string>` passed in `ScreenImages`, the palace-background pattern, so render tests need no Vite.
- Portrait lookup falls back to the placeholder whenever the key is absent or unknown, so bad content data never breaks the screen.

## Data flow
```mermaid
%%{init: {"themeCSS": "foreignObject { overflow: visible; }"}}%%
sequenceDiagram
  participant User
  participant web
  participant content
  participant core
  rect rgb(216,245,216)
  User->>web: clicks a consort in 後宮
  web->>content: her title, portrait key, labels
  web->>User: her screen
  User->>web: 閒談 or 侍寢
  web->>core: her ID and the visit
  core-->>web: new state, 寵愛 gain, turn end if any
  web->>User: result, summary or ending
  User->>web: 賞賜 or a 位分
  web->>core: her ID, and the 位分
  core-->>web: new state, 寵愛 gain
  web->>User: her screen, updated
  end
```
Legend: green = new, amber = changed, red dashed = removed.
- 閒談 at 夜 runs the full turn end: aging, economy, buildings, drill and march, exactly as a palace action does.

## Schema and interface changes
- `Consort` (core; one member of the 後宮: ID, name, age, 位分, 寵愛) adds `giftedTurn` and `rankChangedTurn`, the turns of her last 賞賜 and 位分 change, for the once-per-half-season limits.
- `CONSORT_VISIT_IDS` / `ConsortVisitId` (core; new registry): the interactions that spend an action point, 閒談 and 侍寢.
- `BALANCE.consorts` (core; consort tuning values) adds `visitFavor`, `giftFavor` and `giftCost`.
- New `core` functions: `visitConsort`, `bestowGift`, `canBestowGift`, `setConsortRank`, `canSetConsortRank`, with the outcome types `ConsortVisitOutcome` and `ConsortOutcome` and the reasons `ConsortRejection`.
- `FamousConsortEntry` (content; one 名妃 in the list) is `ConsortData` plus an optional `portrait` key. `GameText.famousConsorts` uses it.
- `GameText.consortVisits` (content; text keyed by core IDs) is new, and `UiText` gains the consort screen labels.
- `Screen` (web; the current screen) adds `consort`; `result` and `summary` replace `actionId` with `act`. `ScreenImages` adds `portraitPlaceholder` and `portraits`.
- Migration: none. There are no saved games, and `schemaVersion` goes from 12 to 13.

<details><summary>Full diff</summary>

```diff
 // core: src/model/consorts.ts
+// The interactions that spend an action point: 閒談, 侍寢
+export const CONSORT_VISIT_IDS = ['chat', 'night'] as const;
+export type ConsortVisitId = (typeof CONSORT_VISIT_IDS)[number];
 // One member of the 後宮
 export interface Consort {
   id: string;
   name: string;
   baseAge: number;
   rank: ConsortRankId;
   favor: number;
+  giftedTurn: number | null;      // turn of her last 賞賜
+  rankChangedTurn: number | null; // turn of her last 位分 change
 }

 // core: src/rules/consorts.ts
+export type ConsortRejection =
+  | 'dead' | 'not-on-map' | 'unknown-consort'
+  | 'already-gifted' | 'cannot-afford'
+  | 'already-ranked' | 'unknown-rank' | 'same-rank' | 'empress-taken';
+// Result of 閒談 or 侍寢: favor is the applied 寵愛 change
+export type ConsortVisitOutcome =
+  | { ok: false; reason: ConsortRejection; state: GameState }
+  | { ok: true; state: GameState; favor: number; turnEnd: TurnEnd | null };
+// Result of 賞賜 or a 位分 change
+export type ConsortOutcome =
+  | { ok: false; reason: ConsortRejection; state: GameState }
+  | { ok: true; state: GameState; favor: number };

 // content: src/schema.ts
+// One 名妃: core's ConsortData plus an optional portrait key
+export interface FamousConsortEntry extends ConsortData { portrait?: string }
 export interface GameText {
-  famousConsorts: readonly ConsortData[];
+  famousConsorts: readonly FamousConsortEntry[];
+  consortVisits: Record<ConsortVisitId, { name: string }>; // 閒談, 侍寢
 }

 // web: src/screen.ts
+// What spent the action point, for the result and summary screens
+export type Act =
+  | { kind: 'action'; actionId: ActionId }
+  | { kind: 'visit'; visit: ConsortVisitId; consortId: string };
-  | { screen: 'result'; state: GameState; actionId: ActionId; changes: StatChange[] }
+  | { screen: 'result'; state: GameState; act: Act; changes: StatChange[] }
+  | { screen: 'consort'; state: GameState; consortId: string; gifted?: number }
```
</details>

## Out of scope
- What 寵愛 does (for example pregnancy chance): #55.
- 家宴, which moves to #55, where children exist.
- Interactions that lower 寵愛, such as 斥責.
- Portrait art: only the key, lookup and placeholder are added.
- 選妃 (UC-CORE-008).

## Rejected alternatives
- Separate `visitResult` and `visitSummary` screens: they would duplicate the summary's economy, wage and building lines.
- Putting image URLs in `content`: `web` owns assets, and `content` tests would then depend on Vite imports.
- Resetting "used" flags at turn end: a stored turn needs no turn-end code, and matches the existing 早朝 limits.
- Copying the turn-end block into the visit rule: two copies would drift.

<details><summary>Core paths</summary>

## Core paths
- `packages/core/ARCHITECTURE.md`
- `packages/content/ARCHITECTURE.md`
- `packages/web/ARCHITECTURE.md`
- `packages/core/src/model/consorts.ts`
- `packages/core/src/model/state.ts`
- `packages/core/src/index.ts`
- `packages/content/src/schema.ts`

</details>
