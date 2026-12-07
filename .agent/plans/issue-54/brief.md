# Brief: 後宮 foundation, a new game starts with a 皇后

## Summary
The game gets a 後宮. `GameState` (the whole saved game in `core`) gains a list of consorts. A new game draws one 皇后 from a new list of about thirty famous historical consorts in `content`. A 後宮 button on the palace map opens a screen that lists the consorts as disabled buttons. Nothing can be done with them yet.

## Features
- A new game starts with one 皇后, a famous consort drawn with the seed, aged near the emperor and with a fixed 寵愛.
- A 後宮 button on the map, between 養心殿 and 御花園, opens at any action point for free, but not after death.
- The 後宮 screen lists each consort as a disabled 「皇后 衛子夫」 style button, highest 位分 first, plus 返回.

## Risk
`medium`: core paths change (`GameState`, `STAT_REGISTRY`, `core`'s index, three architecture docs) and three modules change. The `GameState` change is **additive**: a new `consorts` field, a new stat and new registries, with nothing removed or retyped. There are no saved games yet.

## Decisions to review
- **位分 list:** only the four ranks the issue names (皇后, 貴妃, 妃, 嬪), highest first, so later slices add lower ranks when they need them.
- **Starting 寵愛:** 50, the middle of 0–100, because the issue asks for a fixed value without giving one.
- **Button placement:** halfway between the 御花園 and 養心殿 buttons and styled like them, because it reads as a place on the map.
- **The 名妃 list:** thirty well-known empresses and consorts from 漢 to 明, listed in `tasks.md` and following the issue's naming rules.
- **Screen heading:** the 後宮 screen's heading reads 「後宮」, the same as its button.

## Screenshots
- `harem` (new): the 後宮 screen with the header bar, the heading, one disabled 「皇后 …」 button and 返回.
- `palace-map` (changed description): the palace map, now with the 後宮 button between 養心殿 and 御花園.

## Use cases
**Added**
- `UC-CORE-028a` Consorts: the state holds every consort in joining order, each with an ID, name, age, 位分 and 寵愛.
- `UC-CORE-028b` 位分: 位分 are ranked highest first, with at most one 皇后.
- `UC-CORE-028c` Starting 皇后: a new game draws one 皇后 from the 名妃 list with the seed, after the officials, so a seed's stats and officials don't change.
- `UC-CORE-028d` No repeats: a 名妃 already in the 後宮 is never drawn again.
- `UC-CORE-028e` 寵愛: kept within 0–100 bounds, starts at a fixed balance value, doesn't change yet.
- `UC-CORE-028f` Age: drawn near the emperor's starting age, rises with the reign year, no effect.
- `UC-CORE-028g` By 位分: consorts can be listed highest 位分 first.
- `UC-CONTENT-006a` List: about thirty famous consorts, each with a unique ID and a unique 2–4 character name.
- `UC-CONTENT-006b` Names: a recorded personal name, or a fitting made-up one, never a title.
- `UC-WEB-023a` Button: a 後宮 button on the map between 養心殿 and 御花園. It is not a palace.
- `UC-WEB-023b` Opening: opens at any action point, costs nothing, not after death.
- `UC-WEB-023c` Consort list: one button per consort, titled by 位分 and name, highest 位分 first.
- `UC-WEB-023d` No interaction yet: every consort button is disabled.
- `UC-WEB-023e` Back: 返回 goes back to the map.
- Content text rule (no ID): a consort's title is her 位分 then her name, such as 「皇后 衛子夫」.

**Changed**
- `UC-WEB-003b` Choosing a 年號: starts the game with regions, names and buildings → also with the 名妃 list.
- `UC-WEB-004c` Palace map: one button per palace → plus the 後宮 button.

## Architecture
```mermaid
graph LR
  web --> content
  web --> core
  content --> core
  class core,content,web changed
  classDef changed fill:#fff1c2,stroke:#b7791f
```
Legend: green = new, amber = changed, red dashed = removed.
- **core:** adds the consort list to `GameState`, the 位分 registry, the 寵愛 stat, the starting 皇后 draw, and age and sort helpers.
- **content:** adds the 名妃 list, 位分 names, the 寵愛 label, the screen texts and a title formatter.
- **web:** adds the 後宮 button and screen.

### core
```mermaid
flowchart LR
  CM["model/consorts.ts: 位分 registry, Consort and ConsortData types"]:::added
  CR["rules/consorts.ts: draw a 名妃, consort age, sort by 位分"]:::added
  ST["model/state.ts: GameState gains consorts; createInitialState draws the 皇后"]:::changed
  SR["model/stats.ts: STAT_REGISTRY gains 寵愛 (owner consort)"]:::changed
  BA["model/balance.ts: BALANCE.consorts start 寵愛 and age spread"]:::changed
  IX["index.ts: exports"]:::changed
  CM --> CR
  CR -->|"drawn 皇后 (new)"| ST
  BA --> CR
  SR --> CM
  CR --> IX
  ST --> IX
  classDef added fill:#d8f5d8,stroke:#2e7d32
  classDef changed fill:#fff1c2,stroke:#b7791f
```
Legend: green = new, amber = changed, red dashed = removed.

The 後宮 lives in `GameState` so later slices (選妃, 與皇后互動, pregnancy) build on it. `SCHEMA_VERSION` goes from 11 to 12.

Design choices:
- A consort stores her age in 元年 and the current age is derived from the turn, like the emperor's, so nothing ticks at turn end.
- A 名妃's consort ID is the 名妃 ID, so "already drawn" is a search of `consorts`, like `Official.notable`.
- 寵愛 is a `STAT_REGISTRY` entry with a new owner `consort`, because the registry is where every stat's bounds live.
- The 皇后 is drawn after all officials so that every existing seed still gives the same emperor stats and officials.
- The draw takes two random numbers, the 名妃 then the age, with each whole age in the spread equally likely.
- One drawing helper returns nothing when every 名妃 is taken, so 選妃 can reuse it.
- The 名妃 list is an optional last parameter of `createInitialState`, so a game started without it, as many tests do, has no consort instead of failing.
- Sorting by 位分 lives in `core` and is stable, so consorts of one 位分 keep their joining order.

### content
```mermaid
flowchart LR
  FC["famousConsorts.ts: thirty 名妃"]:::added
  SC["schema.ts: GameText gains consortRanks and famousConsorts; UiText gains 後宮 texts"]:::changed
  IX["index.ts: 位分 names, 寵愛 label, 後宮 texts"]:::changed
  FM["format.ts: formatConsortTitle"]:::changed
  FC --> IX
  SC --> IX
  IX --> FM
  classDef added fill:#d8f5d8,stroke:#2e7d32
  classDef changed fill:#fff1c2,stroke:#b7791f
```
Legend: green = new, amber = changed, red dashed = removed.

The 名妃 list follows the 名臣 list's one-line-per-entry style.

Design choices:
- The list is typed with `core`'s `ConsortData` as it is, with no extra fields, because no other 名妃 data exists yet.
- 名妃 names are not added to the official name pool's reserved list, because the pool's given names are male names and can't produce them.

### web
```mermaid
flowchart LR
  PM["palaceMap.ts: HAREM_ANCHOR"]:::changed
  SC["screen.ts: harem screen, openHarem, closeHarem; chooseEraName passes the 名妃 list"]:::changed
  RD["render.ts: 後宮 button on the map, renderHaremScreen"]:::changed
  MN["main.ts: click handlers, passes famousConsorts"]:::changed
  CSS["style.css: 後宮 button styled like palace buttons"]:::changed
  SS["screenshots.json: harem scenario"]:::changed
  PM --> RD
  SC --> RD
  MN --> SC
  classDef changed fill:#fff1c2,stroke:#b7791f
```
Legend: green = new, amber = changed, red dashed = removed.

A new `harem` screen is added beside `atlas`, opened from the map instead of from a palace.

Design choices:
- The 後宮 button is drawn outside `PALACE_IDS` with its own anchor constant, because it is not a palace and must not get a palace's background, actions or "closed" state.
- The `harem` screen holds only the state; the list is read from `state.consorts` on each draw.
- Consort buttons carry `data-consort` with the consort's ID so the next slice can wire clicks without changing the markup.

## Data flow
```mermaid
sequenceDiagram
  participant User
  participant web
  participant content
  participant core
  rect rgb(255,241,194)
  User->>web: "chosen 年號"
  content-->>web: "regions, names, buildings and the 名妃 list (changed)"
  web->>core: "seed, 年號 and that data (changed)"
  core-->>web: "new game with one 皇后 (changed)"
  end
  rect rgb(216,245,216)
  User->>web: "clicks 後宮 on the map"
  web->>core: "consorts sorted by 位分"
  core-->>web: "the 皇后"
  content-->>web: "位分 names and screen texts"
  web-->>User: "後宮 screen with a disabled 皇后 button"
  User->>web: "clicks 返回"
  web-->>User: "palace map, state unchanged"
  end
```
Opening and leaving the 後宮 change no game state.

## Schema and interface changes
- `GameState` (core; the whole game) adds `consorts`, every consort in joining order, so the 後宮 has somewhere to live.
- `Consort` (core, new; one consort: ID, name, age in 元年, 位分, 寵愛).
- `ConsortData` (core, new; one 名妃 in the content list: ID and name).
- `CONSORT_RANK_IDS`, `ConsortRankId`, `EMPRESS_RANK` (core, new; the 位分 ranked highest first, and the 皇后's ID).
- `STAT_REGISTRY` / `StatId` (core; every stat and its bounds) add `favor` (寵愛) with a new owner `consort` and `CONSORT_STAT_IDS`.
- `BALANCE` (core; tuning numbers) adds `consorts.startingFavor` and `consorts.ageSpread`.
- `createInitialState` (core; starts a game) takes an optional 名妃 list as a new last parameter.
- `consortAge`, `consortsByRank`, `drawFamousConsort` (core, new functions).
- `GameText` (content; text for core registries and data lists) adds `consortRanks` and `famousConsorts`; `statLabels` gains `favor`.
- `UiText` (content; screen labels) adds the 後宮 button, heading and back texts.
- `formatConsortTitle` (content, new).
- `Screen` (web; the current screen) adds `harem`. `chooseEraName` takes an optional 名妃 list.

Migration: none. There are no saved games, and `SCHEMA_VERSION` goes up to 12.

<details><summary>Full diff</summary>

```diff
 // core/src/model/consorts.ts (new)
+export const CONSORT_RANK_IDS = ['huanghou', 'guifei', 'fei', 'pin'] as const; // 位分, highest first
+export type ConsortRankId = (typeof CONSORT_RANK_IDS)[number];
+export const EMPRESS_RANK: ConsortRankId = 'huanghou';
+export interface ConsortData { id: string; name: string }   // a 名妃 in content's list
+export interface Consort { id: string; name: string; baseAge: number; rank: ConsortRankId; favor: number } // one consort; baseAge = age in 元年

 // core/src/model/state.ts
-export const SCHEMA_VERSION = 11;
+export const SCHEMA_VERSION = 12;
 export interface GameState {
   ...
+  consorts: Consort[]; // every consort, joining order
   dead: boolean;
 }
-createInitialState(seed, eraName, regions, names, buildings = [])
+createInitialState(seed, eraName, regions, names, buildings = [], famousConsorts = [])

 // core/src/model/stats.ts
+export const CONSORT_STAT_IDS = ['favor'] as const;
-export type StatOwner = 'emperor' | 'nation' | 'region' | 'official';
+export type StatOwner = 'emperor' | 'nation' | 'region' | 'official' | 'consort';
+  { id: 'favor', min: 0, max: 100, owner: 'consort' },

 // core/src/model/balance.ts
+  consorts: { startingFavor: 50, ageSpread: 2 },

 // content/src/schema.ts
 interface UiText {
+  haremButton: string; haremHeading: string; haremBack: string;
 }
 interface GameText {
+  consortRanks: Record<ConsortRankId, { name: string }>;
+  famousConsorts: readonly ConsortData[];
 }

 // web/src/screen.ts
+  | { screen: 'harem'; state: GameState }
```
</details>

## Out of scope
- 與皇后互動 (UC-CORE-002): consort buttons stay disabled.
- 選妃 or adding consorts by event (UC-CORE-008).
- Pregnancy (#55).
- Consort stats beyond 寵愛, and changes to 寵愛.
- Consort illness and death.

## Rejected alternatives
- Storing the current age and adding a year at each 春上: it adds a turn-end step and can drift, whereas deriving the age from the turn can't.
- Making 後宮 a palace in `PALACE_IDS`: it would need a background, a description and actions, and would show up in every palace registry.
- Keeping 寵愛's bounds in `BALANCE`: stat bounds already live in `STAT_REGISTRY`.
- Sorting consorts in `web`: the rank order belongs to `core`'s registry, and later rules will need the same order.

<details><summary>Core paths</summary>

## Core paths
- `docs/architecture.md`
- `packages/core/ARCHITECTURE.md`
- `packages/content/ARCHITECTURE.md`
- `packages/web/ARCHITECTURE.md`
- `packages/core/src/model/consorts.ts`
- `packages/core/src/model/state.ts`
- `packages/core/src/model/stats.ts`
- `packages/core/src/model/balance.ts`
- `packages/core/src/index.ts`
- `packages/content/src/schema.ts`

</details>
