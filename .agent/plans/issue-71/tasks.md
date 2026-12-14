# 與妃嬪互動 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let the player open any consort's screen from the 後宮 and 閒談, 侍寢, 賞賜 or change her 位分.

**Architecture:** `core` adds two per-consort "used this half-season" turns to `Consort`, a `CONSORT_VISIT_IDS` registry, `BALANCE.consorts` values and five rules in `src/rules/consorts.ts`. 閒談 and 侍寢 spend the action point through a `spendActionPoint` helper pulled out of `takeAction`, so the turn end is shared. `content` adds an optional `portrait` key to each 名妃 entry and the screen text. `web` adds a `consort` screen, generalises `result` and `summary` to say what spent the action point (`Act`), and adds a placeholder portrait asset.

**Tech Stack:** TypeScript, Vitest, Vite, npm workspaces.

**Spec:** issue #71, `packages/core/USE_CASES.md` (UC-CORE-002, UC-CORE-012, UC-CORE-028), `packages/content/USE_CASES.md` (UC-CONTENT-006, "Text rules"), `packages/web/USE_CASES.md` (UC-WEB-004, UC-WEB-023, UC-WEB-024), `packages/core/ARCHITECTURE.md`, `packages/content/ARCHITECTURE.md`, `packages/web/ARCHITECTURE.md`, `docs/architecture.md`.

## Global Constraints
- Player-facing text is Traditional Chinese and lives in `content`. Exact numbers live in `BALANCE.consorts` only.
- `core` has no DOM and only seeded randomness. 閒談, 侍寢 and 賞賜 each draw exactly one number from `rngState` (the variance). A 位分 change draws none.
- A use case marked `implemented` must be named in a test name or comment. Once split, tests name the sub-cases, never the parent: every sub-case UC-CORE-002a–002l and UC-WEB-024a–024k is named by at least one test below. The sub-cases have no `(planned)` marker, so they take their parent's status from its index row. Flip the UC-CORE-002 and UC-WEB-024 index rows from `planned` to `implemented` only in the task whose tests name all of their sub-cases (Task 2 for 002, covering Task 1's 002a–d and 002j too; Task 5 for 024, covering Task 4's 024a, d, e, f and j). Remove `(planned)` from UC-CONTENT-006c in Task 3.
- Never name an existing game anywhere. The placeholder portrait is original.
- New values: `BALANCE.consorts.visitFavor = { chat: 2, night: 4 }`, `BALANCE.consorts.giftFavor = 6`, `BALANCE.consorts.giftCost = 20000`. Variance is `BALANCE.actionVariance` (1). `SCHEMA_VERSION = 13`.
- Between tasks, `vitest` for the touched packages must pass. `npm run typecheck` may fail in `web` between Task 2 and Task 4 only if a `web` fixture builds a `Consort` literal; fix those fixtures in Task 4.

## Review Focus
1. **Last action point:** 閒談 or 侍寢 at 夜 must end the turn exactly as a palace action does (aging, economy, buildings, drill, march), and `takeAction` must give identical results after the refactor. Tested in Task 1.
2. **At 朝:** a visit at 朝 leaves the player on the map at 午, so `canEnterPalace(state, 'xuanzheng')` is false. Tested in Task 1.
3. **皇后 seat:** demoting the 皇后 then promoting another consort works; promoting while someone else is 皇后 is refused; the 皇后 herself never sees 皇后 as a choice (same rank). Tested in Task 2.
4. **Per consort, per half-season:** 賞賜 for consort A doesn't block consort B, and the next half-season unblocks A. Tested in Task 2.
5. **Clamping:** 寵愛 at 100 gives an applied change of 0, which the result screen shows as the "no change" text, not 「寵愛 +0」. Tested in Tasks 1 and 4.

---

### Task 1: core — shared action-point spending, consort fields and 閒談/侍寢

Read first: `docs/architecture.md`, `packages/core/ARCHITECTURE.md` ("State", "名妃 data", "Spending an action point", "Registries", "Interface"), `packages/core/USE_CASES.md` (UC-CORE-002a–d, 002j, UC-CORE-012, UC-CORE-028).

**Files:**
- Modify: `packages/core/src/model/consorts.ts`, `packages/core/src/model/balance.ts`, `packages/core/src/model/state.ts`, `packages/core/src/rules/turn.ts`, `packages/core/src/rules/consorts.ts`, `packages/core/src/index.ts`
- Test: `packages/core/src/rules/consorts.test.ts`, `packages/core/src/rules/turn.test.ts`, `packages/core/src/model/state.test.ts`

**Interfaces:**
- Produces:
  - `src/model/consorts.ts`: `Consort` gains `giftedTurn: number | null; rankChangedTurn: number | null`. `export const CONSORT_VISIT_IDS = ['chat', 'night'] as const; export type ConsortVisitId = (typeof CONSORT_VISIT_IDS)[number];`
  - `BALANCE.consorts` becomes `{ startingFavor: 50, ageSpread: 2, visitFavor: { chat: 2, night: 4 } as Record<ConsortVisitId, number>, giftFavor: 6, giftCost: 20000 }`.
  - `drawFamousConsort` sets `giftedTurn: null, rankChangedTurn: null`. `SCHEMA_VERSION = 13`.
  - `src/rules/turn.ts`: `export function spendActionPoint(state: GameState): { state: GameState; turnEnd: TurnEnd | null }`. Its input is the state with the action's effects already applied (stats, `turnDeltas`, `rngState`, consorts) and still at the action point being spent. It holds the body of `takeAction` from `const used = …` on: location `'map'`, `actionPoint + 1`, the `health <= 0` death (actionPoint unchanged, `turnEnd: null`), and after the last action point the aging, death of age and turn end. `takeAction` builds the applied state and calls it. Also export the existing `clamp` as `clampStat(stat: StatId, value: number): number` (not from `index.ts`).
  - `src/rules/consorts.ts`:
    - `export type ConsortRejection = 'dead' | 'not-on-map' | 'unknown-consort' | 'already-gifted' | 'cannot-afford' | 'already-ranked' | 'unknown-rank' | 'same-rank' | 'empress-taken';`
    - `export type ConsortVisitOutcome = { ok: false; reason: ConsortRejection; state: GameState } | { ok: true; state: GameState; favor: number; turnEnd: TurnEnd | null };`
    - `export function visitConsort(state: GameState, consortId: string, visit: ConsortVisitId): ConsortVisitOutcome`. Checks in order: `state.dead` → `'dead'`; `state.location !== 'map'` → `'not-on-map'`; no consort with that ID → `'unknown-consort'`. Then `randomInt(state.rngState, -BALANCE.actionVariance, BALANCE.actionVariance)`, `wanted = BALANCE.consorts.visitFavor[visit] + draw.value`, `next = clampStat('favor', favor + wanted)`, `favor` in the outcome is `next - favor`. Calls `spendActionPoint({ ...state, rngState: draw.rngState, consorts })` with the consort replaced in place (keep order).
    - A private helper `findConsortForInteraction(state, consortId)` returning the rejection or the consort, reused by Task 2.
  - Export from `src/index.ts`: `CONSORT_VISIT_IDS`, type `ConsortVisitId`, `visitConsort`, types `ConsortRejection`, `ConsortVisitOutcome`.

- [ ] **Step 1: Write the failing tests** in `rules/consorts.test.ts` (update the `consort()` fixture to add `giftedTurn: null, rankChangedTurn: null`), each named with its ID:
  - `UC-CORE-002a` 閒談 at 午 on the map: the consort's 寵愛 rises by `visitFavor.chat` ± `actionVariance`, `favor` reports the applied change, the player is on the map at 夕, `turnEnd` is null, emperor stats and `turnDeltas` unchanged, other consorts unchanged.
  - `UC-CORE-002a` 閒談 at 夜: `turnEnd` is set, `turn` advanced, `actionPoint` 0, and the state equals (except `consorts` and `rngState`) what `takeAction(rest)` at 夜 from the same state would give for economy, buildings and army — compare `nation`, `regions`, `works`, `army`, `turn` against a `takeAction` run with the same starting state.
  - `UC-CORE-002b` 侍寢 raises by `visitFavor.night` ± variance; with a fixed seed, over many seeds the 侍寢 gain is always greater than or equal to the 閒談 gain minus 2 × variance, and `visitFavor.night > visitFavor.chat`.
  - `UC-CORE-002c` a visit at 朝 on the map leaves the player at 午 and `canEnterPalace(state, 'xuanzheng')` is false.
  - `UC-CORE-002d` the same state and seed always give the same gain; exactly one `nextRandom` step is taken (`rngState` equals `randomInt(...)`'s); 寵愛 at the top bound gives `favor: 0` and stays at the max; at the bottom bound with a negative variance it never goes below the min.
  - `UC-CORE-002d` with an aging death at the last action point, `state.dead` is true and `turnEnd` is set.
  - `UC-CORE-002j` rejected when dead, when in a palace (`enterPalace` first), and for an unknown ID; each returns the same state object.
  - `UC-CORE-028e` update: 寵愛 doesn't change at a turn end (existing test stays), reword the name to match the new text.
- [ ] **Step 2:** In `turn.test.ts`, add `UC-CORE-012e` / `UC-CORE-012f` regression tests that `takeAction` results for a fixed seed are unchanged by the refactor (assert the existing expectations still pass; add one test calling `spendActionPoint` directly at 夜 that returns a `turnEnd`). In `state.test.ts`, extend `UC-CORE-028a` to expect `giftedTurn: null` and `rankChangedTurn: null`.
- [ ] **Step 3:** Run `npx vitest run packages/core` — expect failures.
- [ ] **Step 4:** Implement the interfaces above.
- [ ] **Step 5:** Run `npx vitest run packages/core` and `npm run typecheck --workspace packages/core` (or the root typecheck limited to core) — pass.
- [ ] **Step 6:** Commit `core: 閒談 and 侍寢 spend an action point to raise 寵愛`.

### Task 2: core — 賞賜 and 位分 changes

Read first: `packages/core/ARCHITECTURE.md` ("State", "Interface"), `packages/core/USE_CASES.md` (UC-CORE-002e–l, UC-CORE-028b).

**Files:**
- Modify: `packages/core/src/rules/consorts.ts`, `packages/core/src/index.ts`, `packages/core/USE_CASES.md`
- Test: `packages/core/src/rules/consorts.test.ts`

**Interfaces:**
- Consumes: Task 1's `ConsortRejection`, `findConsortForInteraction`, `clampStat`, `BALANCE.consorts`.
- Produces in `src/rules/consorts.ts`:
  - `export type ConsortOutcome = { ok: false; reason: ConsortRejection; state: GameState } | { ok: true; state: GameState; favor: number };`
  - `bestowGift(state, consortId): ConsortOutcome`. Checks: dead, not-on-map, unknown-consort, then `giftedTurn === state.turn` → `'already-gifted'`, then `state.nation.treasury < BALANCE.consorts.giftCost` → `'cannot-afford'`. Draws the variance like `visitConsort`, adds `giftFavor + draw.value` clamped, subtracts `giftCost` from `nation.treasury`, sets `giftedTurn = state.turn`, keeps location and action point.
  - `canBestowGift(state, consortId): boolean` — the same checks without drawing.
  - `setConsortRank(state, consortId, rank): ConsortOutcome`. Checks: dead, not-on-map, unknown-consort, `rankChangedTurn === state.turn` → `'already-ranked'`, `!CONSORT_RANK_IDS.includes(rank)` → `'unknown-rank'`, `rank === consort.rank` → `'same-rank'`, `rank === EMPRESS_RANK` and another consort holds it → `'empress-taken'`. Sets `rank` and `rankChangedTurn = state.turn`; `favor: 0`; `rngState` unchanged.
  - `canSetConsortRank(state, consortId, rank): boolean` — `setConsortRank(...).ok`.
  - Export `bestowGift`, `canBestowGift`, `setConsortRank`, `canSetConsortRank` and type `ConsortOutcome` from `src/index.ts`.

- [ ] **Step 1: Write the failing tests**, named with IDs:
  - `UC-CORE-002e` 賞賜 takes exactly `giftCost` from 國庫, raises 寵愛 by `giftFavor` ± variance (clamped), and leaves `actionPoint`, `location` and `turn` alone; `BALANCE.consorts.giftFavor > visitFavor.night`.
  - `UC-CORE-002f` `canBestowGift` is true at first, false after 賞賜 for that consort, still true for another consort, true again in the next half-season (set `turn + 1`), and false with 國庫 at `giftCost - 1`; true at exactly `giftCost`.
  - `UC-CORE-002g` demote the starting 皇后 to `xiunv` and promote a 秀女 to `fei`: 寵愛 unchanged, no action point used, `rngState` unchanged; a second change for the same consort in the same half-season is refused; next half-season allowed.
  - `UC-CORE-002h` with a 皇后 present, promoting another consort to 皇后 is `'empress-taken'`; after demoting the 皇后, promoting another to 皇后 works and there is exactly one; the demoted one can be promoted back in a later half-season once the seat is empty.
  - `UC-CORE-002i` `canSetConsortRank` matches `setConsortRank(...).ok` for every rank in `CONSORT_RANK_IDS` on a two-consort state.
  - `UC-CORE-002j` both rules refused when dead, inside a palace, or for an unknown ID.
  - `UC-CORE-002k` 賞賜 refused as `'already-gifted'` and `'cannot-afford'`, state unchanged.
  - `UC-CORE-002l` refused as `'already-ranked'`, `'unknown-rank'` (cast a bad string), `'same-rank'`, `'empress-taken'`, state unchanged.
- [ ] **Step 2:** Run `npx vitest run packages/core` — fail.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run tests — pass. Check that each of UC-CORE-002a–002l is named by a test (Tasks 1 and 2), then flip the UC-CORE-002 index row to `implemented` in `packages/core/USE_CASES.md`; its sub-cases inherit it.
- [ ] **Step 5:** Commit `core: 賞賜 and 位分 changes`.

### Task 3: content — portrait key and consort screen text

Read first: `packages/content/ARCHITECTURE.md` ("名妃", "Exports"), `packages/content/USE_CASES.md` (UC-CONTENT-006, "Text rules").

**Files:**
- Modify: `packages/content/src/schema.ts`, `packages/content/src/famousConsorts.ts`, `packages/content/src/index.ts`, `packages/content/USE_CASES.md`
- Test: `packages/content/src/famousConsorts.test.ts`, `packages/content/src/index.test.ts`

**Interfaces:**
- Consumes: `ConsortData`, `ConsortVisitId`, `CONSORT_VISIT_IDS` from `@emperor/core`.
- Produces:
  - `schema.ts`: `export interface FamousConsortEntry extends ConsortData { portrait?: string }`; `GameText.famousConsorts: readonly FamousConsortEntry[]`; `GameText.consortVisits: Record<ConsortVisitId, { name: string }>`. Export `FamousConsortEntry` from `src/index.ts` with the other schema types.
  - `famousConsorts.ts` typed `readonly FamousConsortEntry[]`; no entry gets `portrait`.
  - `gameText.consortVisits = { chat: { name: '閒談' }, night: { name: '侍寢' } }`.
  - New `UiText` keys and values:
    - `consortAgeLabel: '年歲'`
    - `portraitPlaceholderAlt: '畫像未備'`
    - `giftButton: '賞賜'`
    - `giftUsed: '本半季已賞賜'`
    - `giftTooPoor: '國庫不足'`
    - `rankHeading: '晉退位分'`
    - `rankCurrent: '現居'`
    - `rankUsed: '本半季已調整過位分'`
    - `consortBack: '返回'`
- [ ] **Step 1: Write the failing tests:** `UC-CONTENT-006c` no entry has a `portrait` yet and the type allows one (a typed literal with `portrait: 'x'` compiles); a "Text rules" test that every ID in `CONSORT_VISIT_IDS` has a non-empty name and the names are 閒談 and 侍寢.
- [ ] **Step 2:** Run `npx vitest run packages/content` — fail.
- [ ] **Step 3:** Implement. Remove `(planned)` from UC-CONTENT-006c.
- [ ] **Step 4:** Run tests and the typecheck — pass.
- [ ] **Step 5:** Commit `content: 名妃 portrait key and consort screen text`.

### Task 4: web — consort screen state and transitions

Read first: `packages/web/ARCHITECTURE.md` ("Screen state", "Assets"), `packages/web/USE_CASES.md` (UC-WEB-004g–h, UC-WEB-023, UC-WEB-024).

**Files:**
- Modify: `packages/web/src/screen.ts`, `packages/web/src/render.ts` (only `renderResultScreen` and `renderSummaryScreen`, for `act`)
- Test: `packages/web/src/screen.test.ts`, `packages/web/src/render.test.ts` (fixtures and the result/summary tests)

**Interfaces:**
- Consumes: `visitConsort`, `bestowGift`, `setConsortRank`, `ConsortVisitId`, `ConsortRankId` from `@emperor/core`; `gameText.consortVisits`, `formatConsortTitle`, `formatChanges` from `@emperor/content`.
- Produces in `screen.ts`:
  - `export type Act = { kind: 'action'; actionId: ActionId } | { kind: 'visit'; visit: ConsortVisitId; consortId: string };`
  - `result` and `summary` replace `actionId: ActionId` with `act: Act`. `performAction` sets `act: { kind: 'action', actionId }`.
  - New `Screen` member `{ screen: 'consort'; state: GameState; consortId: string; gifted?: number }`.
  - `openConsort(screen, consortId)`: only from `harem`, alive, and the consort exists → `{ screen: 'consort', state, consortId }`.
  - `closeConsort(screen)`: `consort` → `{ screen: 'harem', state }`.
  - `performVisit(screen, visit)`: only from `consort`. Calls `visitConsort`. Rejected → same screen. `changes = favor === 0 ? [] : [{ stat: 'favor', amount: favor }]`. Dead → `ending`. `turnEnd` → `summary` with `act: { kind: 'visit', visit, consortId }`, `endedHalfSeason: getHalfSeason(screen.state)` and the turn-end fields as in `performAction`. Otherwise → `result` with the same `act`.
  - `giveGift(screen)`: only from `consort`. Calls `bestowGift`; ok → `{ screen: 'consort', state, consortId, gifted: favor }`.
  - `changeConsortRank(screen, rank)`: only from `consort`. Calls `setConsortRank`; ok → same screen with the new state, keeping `gifted`.
- In `render.ts`:
  - `renderResultScreen`: for `kind: 'action'` unchanged. For `kind: 'visit'`: `<h2>{consortVisits[visit].name}</h2><p id="result-consort">{escaped formatConsortTitle(rank, name)}</p><p id="result-changes">{formatChanges(changes)}</p>` then the continue button. If the consort is not found, omit `#result-consort`.
  - `renderSummaryScreen`: `#summary-action` reads `{action name}：{changes}` for an action, and `{visit name}（{escaped title}）：{changes}` for a visit.
- [ ] **Step 1: Write the failing tests** in `screen.test.ts` (consort fixtures gain `giftedTurn: null, rankChangedTurn: null`), named with IDs:
  - `UC-WEB-024a` `openConsort` from `harem` keeps the same state object; refused from other screens, for an unknown ID, and when dead; `closeConsort` returns to `harem` with the same state.
  - `UC-WEB-024d` `performVisit('chat')` at 午 gives `result` with `act.kind === 'visit'` and `changes` holding the 寵愛 change; at 夜 gives `summary`; with an aging death gives `ending`.
  - `UC-WEB-024e` `continueToMap` from that `result` gives `play` on the map at the next action point.
  - `UC-WEB-024f` `giveGift` stays on `consort` with `gifted` set and lower 國庫; a second call is refused (same screen).
  - `UC-WEB-024j` `changeConsortRank` changes her rank and stays on `consort`; a refused change leaves the screen unchanged.
  - `UC-WEB-004g` existing result tests updated to `act`; add one for the visit result HTML (heading 閒談, `#result-consort`, 「寵愛 +2」) and one where `changes` is `[]` showing the `noChange` text.
  - `UC-WEB-004h` existing summary tests updated; add one for a visit summary line.
- [ ] **Step 2:** Run `npx vitest run packages/web` — fail.
- [ ] **Step 3:** Implement; update every `actionId:` in web tests and `main.ts` to `act`.
- [ ] **Step 4:** Run tests and the typecheck — pass.
- [ ] **Step 5:** Commit `web: consort screen state and visit results`.

### Task 5: web — consort screen, portrait and screenshots

Read first: `packages/web/ARCHITECTURE.md` ("Assets", "Screen state"), `packages/web/USE_CASES.md` (UC-WEB-023, UC-WEB-024).

**Files:**
- Create: `packages/web/src/assets/portrait-placeholder.svg`, `packages/web/src/consortPortraits.ts`
- Modify: `packages/web/src/render.ts`, `packages/web/src/main.ts`, `packages/web/src/style.css`, `packages/web/src/assets/CREDITS.md`, `packages/web/screenshots.json`, `packages/web/USE_CASES.md`
- Test: `packages/web/src/render.test.ts`

**Interfaces:**
- Consumes: Task 4's screen and transitions; `canBestowGift`, `canSetConsortRank`, `consortAge`, `CONSORT_RANK_IDS`, `BALANCE` from `@emperor/core`; Task 3's text.
- Produces:
  - `consortPortraits.ts`: `export const CONSORT_PORTRAITS: Readonly<Record<string, string>> = {};` with a comment that keys are `FamousConsortEntry.portrait` values and values are imported image URLs.
  - `ScreenImages` gains `portraitPlaceholder: string; portraits: Readonly<Record<string, string>>`. `main.ts` imports `./assets/portrait-placeholder.svg` and `CONSORT_PORTRAITS` and passes them.
  - `portrait-placeholder.svg`: an original 3:4 (viewBox `0 0 300 400`) placeholder: a muted silk-coloured background, a thin darker frame, and a plain head-and-shoulders silhouette with a hair bun, in one muted tone. No text inside the image. Add a CREDITS row: `| \`portrait-placeholder.svg\` | Drawn as SVG for this project | 2026-12-14 |`.
  - `renderHaremScreen`: consort buttons lose `disabled`.
  - `renderConsortScreen(screen, text, game, images)`, wired into `renderScreen`. Markup, after `renderHeader`:
    - `<main id="consort-screen"><div id="consort-layout">`
    - Left: `<img id="consort-portrait" src="…" alt="…">`. Source: `images.portraits[entry.portrait]` when the 名妃 entry (by ID in `game.famousConsorts`) has a `portrait` found there; alt is then the escaped title. Otherwise `images.portraitPlaceholder` with alt `text.portraitPlaceholderAlt`.
    - Right `<section id="consort-info">`: `<h2 id="consort-title">{escaped title}</h2>`, a `<dl>` with `{text.consortAgeLabel}` / `<dd id="consort-age">{formatAge(consortAge(state, c))}</dd>` and `{game.statLabels.favor}` / `<dd id="consort-favor">{c.favor}</dd>`.
    - Interaction buttons: one per `CONSORT_VISIT_IDS`, `<button type="button" id="visit-{id}" data-visit="{id}">{name}</button>`; then `<button type="button" id="consort-gift">{giftButton}（{formatTaels(BALANCE.consorts.giftCost)}）</button>`, disabled when `!canBestowGift` with a tag `<span class="consort-tag">` reading `giftUsed` when `giftedTurn === state.turn`, else `giftTooPoor`. When `screen.gifted !== undefined`: `<p id="gift-result" role="status">{giftButton}：{formatChanges(gifted === 0 ? [] : [{ stat: 'favor', amount: gifted }])}</p>`.
    - `<h3>{rankHeading}</h3><div id="rank-list">` with one `<button type="button" id="rank-{rank}" data-rank="{rank}">{consortRanks[rank].name}</button>` per `CONSORT_RANK_IDS`, `disabled` when `!canSetConsortRank`; the current one gets `aria-current="true"` and a `<span class="consort-tag">` with `rankCurrent`. When `rankChangedTurn === state.turn`, `<p id="rank-used">{rankUsed}</p>` above the list.
    - `<button type="button" id="close-consort">{consortBack}</button></div></main>`.
  - `main.ts` click handling: `[data-consort]` → `openConsort(current, el.dataset.consort)`, `[data-visit]` → `performVisit`, `#consort-gift` → `giveGift`, `[data-rank]` → `changeConsortRank`, `#close-consort` → `closeConsort`.
  - `style.css`: `#consort-layout` is a two-column grid (portrait left, info right) inside the existing `@media (min-width: 768px)` block, and a single column below it with the portrait first. The portrait keeps its 3:4 ratio with a capped width. Match the 後宮 screen's button styling for the new buttons; disabled buttons dimmed like `#consort-list button:disabled`.
  - `screenshots.json`: change the `harem` description to 「後宮畫面：頂端狀態列、標題、可點選的皇后按鈕與返回按鈕」. Add after it, each starting with `click #start`, `click #era-suggestion-0`, `click #open-harem`, `click #consort-list [data-consort]`:
    - `consort`: 「妃嬪畫面：左側預設畫像，右側位分姓名、年歲與寵愛，閒談、侍寢、賞賜按鈕與位分清單」, then `waitFor #consort-screen`.
    - `consort-gift`: 「賞賜之後：寵愛上升、國庫減少、賞賜按鈕停用並註明本半季已賞賜」, then `click #consort-gift`, `waitFor #gift-result`.
    - `consort-rank`: 「皇后降為妃之後：位分清單停用並註明本半季已調整」, then `click #rank-fei`, `waitFor #rank-used`.
    - `consort-visit`: 「閒談之後的結果畫面：閒談、皇后姓名與寵愛變化」, then `click #visit-chat`, `waitFor #result-consort`.
- [ ] **Step 1: Write the failing render tests**, named with IDs:
  - `UC-WEB-023d` the consort buttons are enabled (replaces the old "disabled" test).
  - `UC-WEB-024b` header, `#consort-title` with `formatConsortTitle`, `#consort-age` with `formatAge`, `#consort-favor` with the number; title escaped.
  - `UC-WEB-024c` placeholder `src` and alt with no portrait; with `famousConsorts` overridden to give the consort `portrait: 'k'` and `images.portraits = { k: '/img/k.webp' }`, the portrait `src` is that URL and alt is the title; a key missing from `portraits` falls back to the placeholder.
  - `UC-WEB-024d` one button per visit with its name.
  - `UC-WEB-024f` the gift button shows the cost via `formatTaels`; `#gift-result` shows 「賞賜：寵愛 +6」 when `gifted` is 6.
  - `UC-WEB-024g` disabled with `giftUsed` when `giftedTurn === turn`; with `giftTooPoor` when 國庫 is below the cost.
  - `UC-WEB-024h` eight rank buttons in registry order, current marked and disabled; for a non-皇后 consort with a 皇后 present, 皇后 is disabled; after the 皇后 is demoted, 皇后 is enabled for others.
  - `UC-WEB-024i` with `rankChangedTurn === turn`, `#rank-used` is shown and every rank button is disabled.
  - `UC-WEB-024k` `#close-consort` is present; a `screen.test.ts` test that after a rank change, closing then rendering `harem` lists her in her new place.
- [ ] **Step 2:** Run `npx vitest run packages/web` — fail.
- [ ] **Step 3:** Implement, including the SVG, CSS, `main.ts` wiring and screenshot scenarios. Update the `images` fixture in `render.test.ts` with `portraitPlaceholder` and `portraits: {}`.
- [ ] **Step 4:** Run tests, the typecheck and `npm run build --workspace packages/web` (or `npm run build`) — pass. Check that each of UC-WEB-024a–024k is named by a test (Tasks 4 and 5), then flip the UC-WEB-024 index row to `implemented` in `packages/web/USE_CASES.md`; its sub-cases inherit it.
- [ ] **Step 5:** Commit `web: consort screen with portrait, interactions and 位分 list`.

### Task 6: whole repo — verify

- [ ] **Step 1:** Run `npm run verify`. Expected: pass.
