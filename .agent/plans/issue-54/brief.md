# Brief: 後宮 foundation, a new game starts with a 皇后

## Changes since last review
- 位分 list: now the eight ranks from review, 皇后、妃、嬪、婕妤、才人、美人、寶林、秀女, replacing 皇后、貴妃、妃、嬪. Still only 皇后 is used, at most one.
- The 名妃 name test now also rejects the new rank names 才人、寶林、秀女 in a name.
- Architecture diagrams redrawn in the template's style: node text is a name only, with one line per coloured node under each diagram. Every Mermaid diagram starts with the `init` line.

## Summary
The game gets a 後宮. `GameState` (the whole saved game in `core`) gains a list of consorts. A new game draws one 皇后 from a new list of about thirty famous historical consorts in `content`. A 後宮 button on the palace map opens a screen that lists the consorts as disabled buttons. Nothing can be done with them yet.

## Features
- A new game starts with one 皇后, a famous consort drawn with the seed, aged near the emperor and with a fixed 寵愛.
- A 後宮 button on the map, between 養心殿 and 御花園, opens at any action point for free, but not after death.
- The 後宮 screen lists each consort as a disabled 「皇后 衛子夫」 style button, highest 位分 first, plus 返回.

## Risk
`medium`: core paths change (`GameState`, `STAT_REGISTRY`, `core`'s index, three architecture docs) and three modules change. The `GameState` change is **additive**: a new `consorts` field, a new stat and new registries, with nothing removed or retyped. There are no saved games yet.

## Decisions to review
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
- `UC-CORE-028b` 位分: eight 位分 ranked highest first, from 皇后 down to 秀女, with at most one 皇后.
- `UC-CORE-028c` Starting 皇后: a new game draws one 皇后 from the 名妃 list with a stream derived from the seed; `rngState` is unchanged, so a seed's stats, officials and every later outcome don't change.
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
%%{init: {"themeCSS": "foreignObject { overflow: visible; }"}}%%
graph LR
  web["web"]:::changed --> content["content"]:::changed
  web --> core["core"]:::changed
  content --> core
  classDef changed fill:#fff1c2,stroke:#b7791f
```
Legend: green = new, amber = changed, red dashed = removed.
- `web`: adds the 後宮 button on the map and the 後宮 screen.
- `content`: adds the 名妃 list, 位分 names, the 寵愛 label, the 後宮 texts and a title formatter.
- `core`: adds consorts to the game state, the 位分 list, the 寵愛 stat and the starting 皇后 draw.

### core
```mermaid
%%{init: {"themeCSS": "foreignObject { overflow: visible; }"}}%%
flowchart LR
  CM["model/consorts.ts"]:::added
  SR["model/stats.ts"]:::changed
  BA["model/balance.ts"]:::changed
  CR["rules/consorts.ts"]:::added
  GS["model/state.ts"]:::changed
  IX["index.ts"]:::changed
  SR -->|"寵愛 bounds (new)"| CM
  CM -->|"位分, types (new)"| CR
  BA -->|"寵愛, age spread (new)"| CR
  CR -->|"drawn 皇后 (new)"| GS
  CR -->|"exports (new)"| IX
  GS --> IX
  classDef added fill:#d8f5d8,stroke:#2e7d32
  classDef changed fill:#fff1c2,stroke:#b7791f
```
Legend: green = new, amber = changed, red dashed = removed.
- `model/consorts.ts`: the 位分 list highest first, the 皇后's rank, and the consort and 名妃 types.
- `model/stats.ts`: the stat registry gains 寵愛, owned by a consort.
- `model/balance.ts`: gains the starting 寵愛 and the age spread.
- `rules/consorts.ts`: draws a 名妃, works out a consort's age, sorts consorts by 位分.
- `model/state.ts`: `GameState` gains the consort list; a new game draws the 皇后; schema version goes up.
- `index.ts`: exports the new types and functions.

Design choices:
- A consort stores her age in 元年 and the current age is derived from the turn, like the emperor's, so nothing ticks at turn end.
- A 名妃's consort ID is the 名妃 ID, so "already drawn" is a search of `consorts`, like `Official.notable`.
- 寵愛 is a `STAT_REGISTRY` entry with a new owner `consort`, because the registry is where every stat's bounds live.
- The 皇后 is drawn from a stream derived from the seed (like the 年號 suggestions) and `rngState` is left alone, so every existing seed still gives the same emperor stats, officials and later rolls, and no other screenshot scenario changes.
- The draw takes two random numbers, the 名妃 then the age, with each whole age in the spread equally likely.
- One drawing helper returns nothing when every 名妃 is taken, so 選妃 can reuse it.
- The 名妃 list is an optional last parameter of `createInitialState`, so a game started without it, as many tests do, has no consort instead of failing.
- Sorting by 位分 lives in `core` and is stable, so consorts of one 位分 keep their joining order.

### content
```mermaid
%%{init: {"themeCSS": "foreignObject { overflow: visible; }"}}%%
flowchart LR
  FC["famousConsorts.ts"]:::added
  SC["schema.ts"]:::changed
  IX["index.ts"]:::changed
  FM["format.ts"]:::changed
  FC -->|"名妃 list (new)"| IX
  SC -->|"text types (changed)"| IX
  IX -->|"位分 names (new)"| FM
  classDef added fill:#d8f5d8,stroke:#2e7d32
  classDef changed fill:#fff1c2,stroke:#b7791f
```
Legend: green = new, amber = changed, red dashed = removed.
- `famousConsorts.ts`: the thirty 名妃, one per line.
- `schema.ts`: game text gains 位分 names and the 名妃 list; UI text gains the 後宮 texts.
- `index.ts`: fills in the eight 位分 names, the 寵愛 label and the 後宮 texts.
- `format.ts`: adds the title formatter, 位分 then name.

Design choices:
- The list is typed with `core`'s `ConsortData` as it is, with no extra fields, because no other 名妃 data exists yet.
- 名妃 names are not added to the official name pool's reserved list, because the pool's given names are male names and can't produce them.

### web
```mermaid
%%{init: {"themeCSS": "foreignObject { overflow: visible; }"}}%%
flowchart LR
  MN["main.ts"]:::changed
  SC["screen.ts"]:::changed
  PM["palaceMap.ts"]:::changed
  RD["render.ts"]:::changed
  CSS["style.css"]:::changed
  SS["screenshots.json"]:::changed
  MN -->|"後宮 clicks, 名妃 list (changed)"| SC
  SC -->|"harem screen (new)"| RD
  PM -->|"後宮 anchor (new)"| RD
  classDef changed fill:#fff1c2,stroke:#b7791f
```
Legend: green = new, amber = changed, red dashed = removed.
- `main.ts`: wires the 後宮 and 返回 clicks and passes the 名妃 list when a game starts.
- `screen.ts`: adds the `harem` screen and opening and closing it; starting a game takes the 名妃 list.
- `palaceMap.ts`: adds the 後宮 button's position on the map.
- `render.ts`: draws the 後宮 button on the map and the 後宮 screen.
- `style.css`: styles the 後宮 button like the palace buttons, and the consort list as a column.
- `screenshots.json`: adds the `harem` scenario and updates the map's description.

Design choices:
- The 後宮 button is drawn outside `PALACE_IDS` with its own anchor constant, because it is not a palace and must not get a palace's background, actions or "closed" state.
- The `harem` screen holds only the state; the list is read from `state.consorts` on each draw.
- Consort buttons carry `data-consort` with the consort's ID so the next slice can wire clicks without changing the markup.

## Data flow
```mermaid
%%{init: {"themeCSS": "foreignObject { overflow: visible; }"}}%%
sequenceDiagram
  participant User
  participant web
  participant content
  participant core
  rect rgb(255,241,194)
  User->>web: "chosen 年號"
  content-->>web: "game data and 名妃 list"
  web->>core: "seed, 年號, that data"
  core-->>web: "new game with a 皇后"
  end
  rect rgb(216,245,216)
  User->>web: "clicks 後宮"
  web->>core: "consorts by 位分"
  core-->>web: "the 皇后"
  content-->>web: "位分 names, screen texts"
  web-->>User: "disabled 皇后 button"
  User->>web: "clicks 返回"
  web-->>User: "palace map"
  end
```
Opening and leaving the 後宮 change no game state.

## Schema and interface changes
- `GameState` (core; the whole game) adds `consorts`, every consort in joining order, so the 後宮 has somewhere to live.
- `Consort` (core, new; one consort: ID, name, age in 元年, 位分, 寵愛).
- `ConsortData` (core, new; one 名妃 in the content list: ID and name).
- `CONSORT_RANK_IDS`, `ConsortRankId`, `EMPRESS_RANK` (core, new; the eight 位分 ranked highest first, and the 皇后's ID).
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
+// 位分, highest first: 皇后, 妃, 嬪, 婕妤, 才人, 美人, 寶林, 秀女
+export const CONSORT_RANK_IDS = ['huanghou', 'fei', 'pin', 'jieyu', 'cairen', 'meiren', 'baolin', 'xiunv'] as const;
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
+  haremButton: string; haremHeading: string; haremBack: string; // 後宮 screen labels
 }
 interface GameText {
+  consortRanks: Record<ConsortRankId, { name: string }>; // 位分 names
+  famousConsorts: readonly ConsortData[];                // the 名妃 list
 }

 // web/src/screen.ts
+  | { screen: 'harem'; state: GameState } // the 後宮 screen
```
</details>

## Out of scope
- 與皇后互動 (UC-CORE-002): consort buttons stay disabled.
- 選妃 or adding consorts by event (UC-CORE-008).
- Pregnancy (#55).
- Any 位分 other than 皇后 in play.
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
