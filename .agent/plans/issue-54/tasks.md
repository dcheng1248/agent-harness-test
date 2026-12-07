# 後宮 foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A new game starts with one 皇后 drawn from a 名妃 list, and a 後宮 button on the palace map opens a read-only list of consorts.

**Architecture:** `core` adds `src/model/consorts.ts` (位分 registry and types), `src/rules/consorts.ts` (draw, age, sort), a `consorts` field on `GameState` and a 寵愛 stat. `content` adds `src/famousConsorts.ts`, 位分 names, 寵愛 label, 後宮 texts and `formatConsortTitle`. `web` adds a `harem` screen opened from a button on the map.

**Tech Stack:** TypeScript, Vitest, Vite, npm workspaces.

**Spec:** Issue #54, `packages/core/USE_CASES.md` (UC-CORE-028), `packages/content/USE_CASES.md` (UC-CONTENT-006, Text rules, Formatting), `packages/web/USE_CASES.md` (UC-WEB-003b, UC-WEB-004c, UC-WEB-023), `docs/architecture.md`, and each module's `ARCHITECTURE.md`.

## Global Constraints

- Player-facing text is Traditional Chinese and lives only in `content`. Never name an existing game anywhere.
- `core` has no DOM and uses only `nextRandom` for randomness.
- The 皇后 is drawn **after** all officials in `createInitialState`. For any seed, `stats` and `officials` must equal what the same call without a 名妃 list gives.
- `createInitialState` and `chooseEraName` take the 名妃 list as an optional last parameter defaulting to `[]`. With `[]` the game has no consort and nothing throws.
- `SCHEMA_VERSION` goes from 11 to 12.
- Every `implemented` use case must be named in a test name or comment, by sub-case ID. Flip UC-CORE-028, UC-CONTENT-006 and UC-WEB-023 from `planned` to `implemented` in the tasks that test them.
- Run `npm run verify` and `node .agent/scripts/check-ids.mjs` before calling the work complete.

## Review Focus

1. **All 名妃 taken or none given**: `drawFamousConsort` with every ID already a consort, or with `[]`, returns `null`; `createInitialState` with `[]` gives `consorts: []`. Test in Task 1.
2. **Same seed, same court**: for seeds 1, 7, 42, `createInitialState(..., buildings, famous)` has the same `stats` and `officials` as without `famous`. Test in Task 1.
3. **Age at the year boundary**: a consort with `baseAge` 16 is 16 at turn 7 and 17 at turn 8. Test in Task 1.
4. **Opening 後宮 when it shouldn't open**: `openHarem` on a dead state, inside a palace, or from a non-`play` screen returns the same screen object. Test in Task 3.
5. **Consort name in markup**: a consort named `<b>` renders escaped. Test in Task 3.

---

### Task 1: core — consorts in the game state

Read first: `docs/architecture.md`, `packages/core/ARCHITECTURE.md` ("State", "名妃 data", "Registries", "Interface"), `packages/core/USE_CASES.md` (UC-CORE-028).

**Files:**
- Create: `packages/core/src/model/consorts.ts`, `packages/core/src/rules/consorts.ts`, `packages/core/src/rules/consorts.test.ts`
- Modify: `packages/core/src/model/state.ts`, `packages/core/src/model/stats.ts`, `packages/core/src/model/balance.ts`, `packages/core/src/index.ts`, `packages/core/src/model/state.test.ts` (registry order test near line 176, new tests), `packages/core/USE_CASES.md` (UC-CORE-028 → `implemented`)

**Interfaces:**
- Produces (exported from `@emperor/core`):
  - `CONSORT_RANK_IDS = ['huanghou', 'fei', 'pin', 'jieyu', 'cairen', 'meiren', 'baolin', 'xiunv'] as const` (皇后, 妃, 嬪, 婕妤, 才人, 美人, 寶林, 秀女), `type ConsortRankId`, `EMPRESS_RANK: ConsortRankId = 'huanghou'`.
  - `interface ConsortData { id: string; name: string }`.
  - `interface Consort { id: string; name: string; baseAge: number; rank: ConsortRankId; favor: number }`.
  - `CONSORT_STAT_IDS = ['favor'] as const`, `type ConsortStatId`; `StatId` includes it; `StatOwner` adds `'consort'`; `STAT_IDS` appends it last; `STAT_REGISTRY` appends `{ id: 'favor', min: 0, max: 100, owner: 'consort' }`.
  - `BALANCE.consorts = { startingFavor: 50, ageSpread: 2 }`.
  - `GameState.consorts: Consort[]`, placed after `army` in the interface.
  - `createInitialState(seed, eraName, regions, names, buildings = [], famousConsorts: readonly ConsortData[] = [])`.
  - `drawFamousConsort(rngState: number, famous: readonly ConsortData[], consorts: readonly Consort[], rank: ConsortRankId): { consort: Consort; rngState: number } | null` in `src/rules/consorts.ts`.
  - `consortAge(state: Pick<GameState, 'turn'>, consort: Consort): number` = `consort.baseAge + Math.floor(state.turn / BALANCE.turnsPerYear)`.
  - `consortsByRank(state: Pick<GameState, 'consorts'>): Consort[]`: a new array, stable-sorted by index of `rank` in `CONSORT_RANK_IDS`.

- [ ] **Step 1: Write failing tests** in `src/rules/consorts.test.ts`, each named with its sub-case ID:
  - `UC-CORE-028b`: `CONSORT_RANK_IDS` equals the list above; `EMPRESS_RANK === CONSORT_RANK_IDS[0]`; for seeds 1–50, `createInitialState(seed, '承平', FIXTURE, TEST_NAMES, [], FAMOUS)` has exactly one consort with `rank === EMPRESS_RANK`.
  - `UC-CORE-028d`: with a 3-entry `FAMOUS` and two of them already in `consorts`, `drawFamousConsort` always returns the third (try 20 rng states); with all three taken it returns `null`; with `[]` it returns `null`.
  - `UC-CORE-028e`: the drawn consort's `favor === BALANCE.consorts.startingFavor`, within the `favor` bounds of `STAT_REGISTRY`; after `takeAction` through a full turn end, `favor` is unchanged.
  - `UC-CORE-028f`: over 200 rng states, every `baseAge` is a whole number in `[ascensionAge − ageSpread, ascensionAge + ageSpread]`, and both ends occur. `consortAge({ turn: 7 }, { ...c, baseAge: 16 }) === 16`, `consortAge({ turn: 8 }, …) === 17`.
  - `UC-CORE-028g`: `consortsByRank` on consorts with ranks `['meiren', 'huanghou', 'meiren', 'fei']` (ids a, b, c, d) gives ids `['b', 'd', 'a', 'c']`, and does not mutate the input.
- [ ] **Step 2: Add tests to `src/model/state.test.ts`:**
  - `UC-CORE-028a`: a new state with a 名妃 list has `consorts` of length 1 with `id`, `name` from the list, `baseAge`, `rank`, `favor`; `SCHEMA_VERSION === 12`; the state survives `JSON.parse(JSON.stringify(s))` unchanged.
  - `UC-CORE-028c`: same seed and list → same consort (deterministic); for seeds 1, 7, 42 the `stats` and `officials` equal those from the call without the list; with `[]` or no list, `consorts` is `[]`; across seeds 1–200 with a 30-entry list, more than one distinct 名妃 is drawn.
  - Update the `UC-CORE-014a` registry test: `STAT_IDS` ends with `'favor'`, and `favor` is `[0, 100, 'consort']`.
- [ ] **Step 3: Run** `npx vitest run packages/core` — expect FAIL.
- [ ] **Step 4: Implement.** `drawFamousConsort`: `available = famous.filter(f => !consorts.some(c => c.id === f.id))`; empty → `null`. First `nextRandom` picks `available[Math.floor(value * available.length)]`; second picks `baseAge = BALANCE.ascensionAge − ageSpread + Math.floor(value * (2 * ageSpread + 1))`. `favor = BALANCE.consorts.startingFavor`, `id`/`name` copied from the 名妃. In `createInitialState`, after the official loop, call it with `rank = EMPRESS_RANK` and `consorts = []`, push the result and take its `rngState`. Export everything in Interfaces from `src/index.ts`.
- [ ] **Step 5: Run** `npx vitest run packages/core` — expect PASS. Until Task 2, the repo type check fails in `packages/content/src/index.ts` only, because `statLabels` lacks `favor`; that is expected.
- [ ] **Step 6:** Mark UC-CORE-028 `implemented` in `packages/core/USE_CASES.md`.
- [ ] **Step 7: Commit** `feat(core): consorts in game state, starting 皇后 (UC-CORE-028)`.

### Task 2: content — 名妃 list and 後宮 text

Read first: `docs/architecture.md`, `packages/content/ARCHITECTURE.md` ("Exports", "名妃"), `packages/content/USE_CASES.md` (UC-CONTENT-006, Text rules, Formatting).

**Files:**
- Create: `packages/content/src/famousConsorts.ts`, `packages/content/src/famousConsorts.test.ts`
- Modify: `packages/content/src/schema.ts`, `packages/content/src/index.ts`, `packages/content/src/format.ts`, `packages/content/src/index.test.ts`, `packages/content/src/format.test.ts`, `packages/content/USE_CASES.md` (UC-CONTENT-006 → `implemented`)

**Interfaces:**
- Consumes: `ConsortData`, `ConsortRankId`, `CONSORT_RANK_IDS` from Task 1.
- Produces:
  - `famousConsorts: readonly ConsortData[]` (exported from `src/famousConsorts.ts` and as `gameText.famousConsorts`).
  - `GameText.consortRanks: Record<ConsortRankId, { name: string }>` = huanghou 皇后, fei 妃, pin 嬪, jieyu 婕妤, cairen 才人, meiren 美人, baolin 寶林, xiunv 秀女.
  - `gameText.statLabels.favor = '寵愛'`.
  - `UiText.haremButton = '後宮'`, `UiText.haremHeading = '後宮'`, `UiText.haremBack = '返回'`.
  - `formatConsortTitle(rank: ConsortRankId, name: string): string` = `gameText.consortRanks[rank].name + ' ' + name` (ASCII space), exported from the package index.

- [ ] **Step 1: Write failing tests:**
  - `famousConsorts.test.ts` `UC-CONTENT-006a`: length between 25 and 35; IDs unique and match `/^[a-z]+(-[a-z]+)*$/`; names unique and match `/^\p{Script=Han}{2,4}$/u`.
  - `UC-CONTENT-006b`: no name contains any of 皇后, 后, 妃, 嬪, 婕妤, 才人, 美人, 寶林, 秀女, 貴人, 夫人, 昭儀, 太后.
  - `index.test.ts` (Text rules): every `CONSORT_RANK_IDS` entry has a Han name; `statLabels.favor` is 寵愛; the three 後宮 ui texts equal the values above.
  - `format.test.ts`: `formatConsortTitle('huanghou', '衛子夫') === '皇后 衛子夫'`.
- [ ] **Step 2: Run** `npx vitest run packages/content` — expect FAIL.
- [ ] **Step 3: Write `src/famousConsorts.ts`**, one entry per line, in this order, with a doc comment like the 名臣 list's:
  `lu-zhi` 呂雉, `zhang-yan` 張嫣, `dou-yifang` 竇猗房, `wang-zhi` 王娡, `chen-ajiao` 陳阿嬌, `wei-zifu` 衛子夫, `wang-zhengjun` 王政君, `zhao-feiyan` 趙飛燕, `zhao-hede` 趙合德, `yin-lihua` 陰麗華, `guo-shengtong` 郭聖通, `deng-sui` 鄧綏, `liang-na` 梁妠, `zhen-mi` 甄宓, `dugu-qieluo` 獨孤伽羅, `zhangsun-wugou` 長孫無垢, `xu-hui` 徐惠, `wu-zhao` 武曌, `shangguan-waner` 上官婉兒, `yang-yuhuan` 楊玉環, `jiang-caiping` 江采蘋, `xiao-chuo` 蕭綽, `liu-e` 劉娥, `gao-taotao` 高滔滔, `li-fengniang` 李鳳娘, `yang-guizhi` 楊桂枝, `ma-xiuying` 馬秀英, `xu-yihua` 徐儀華, `hu-shanxiang` 胡善祥, `wan-zhener` 萬貞兒.
- [ ] **Step 4: Implement** the schema fields, text and `formatConsortTitle`; add `famousConsorts` to `gameText`.
- [ ] **Step 5: Run** `npx vitest run packages/content` — expect PASS. Mark UC-CONTENT-006 `implemented`.
- [ ] **Step 6: Commit** `feat(content): 名妃 list and 後宮 text (UC-CONTENT-006)`.

### Task 3: web — 後宮 button and screen

Read first: `docs/architecture.md`, `packages/web/ARCHITECTURE.md` ("Assets", "Screen state"), `packages/web/USE_CASES.md` (UC-WEB-003b, UC-WEB-004c, UC-WEB-023).

**Files:**
- Modify: `packages/web/src/palaceMap.ts`, `packages/web/src/screen.ts`, `packages/web/src/render.ts`, `packages/web/src/main.ts`, `packages/web/src/style.css`, `packages/web/screenshots.json`, `packages/web/src/screen.test.ts`, `packages/web/src/render.test.ts`, `packages/web/src/palaceMap.test.ts`, `packages/web/USE_CASES.md` (UC-WEB-023 → `implemented`)

**Interfaces:**
- Consumes: `consortsByRank`, `ConsortData` (Task 1); `formatConsortTitle`, `gameText.famousConsorts`, `uiText.haremButton/haremHeading/haremBack` (Task 2).
- Produces:
  - `HAREM_ANCHOR = { x: 50, y: 22 }` in `src/palaceMap.ts`.
  - `Screen` adds `{ screen: 'harem'; state: GameState }`.
  - `chooseEraName(screen, input, regions, names, buildings, famousConsorts: readonly ConsortData[] = [])`, passing it to `createInitialState`.
  - `openHarem(screen: Screen): Screen`: from `play` with `state.location === 'map'` and `!state.dead` → `{ screen: 'harem', state }`; otherwise the same object.
  - `closeHarem(screen: Screen): Screen`: from `harem` → `{ screen: 'play', state }`; otherwise the same object.
  - `renderHaremScreen(screen, text, game): string` = header, then `<main id="harem"><h2>…haremHeading…</h2><div id="consort-list">` one `<button type="button" id="consort-${id}" data-consort="${id}" disabled>${escapeHtml(formatConsortTitle(rank, name))}</button>` per `consortsByRank(state)` `</div><button type="button" id="close-harem">…haremBack…</button></main>`.
  - Map markup gains `<button type="button" id="open-harem" style="left:50%;top:22%">後宮</button>` after the palace buttons, never disabled.

- [ ] **Step 1: Write failing tests:**
  - `screen.test.ts` `UC-WEB-023b`: `openHarem` on the map gives `harem` with the same `state` object at every action point (0–3); it returns the same screen object when dead, when `location` is a palace, and from `atlas`. `closeHarem` gives `play` with the same `state`; it returns the same object from `play`.
  - `UC-WEB-023e`: open then close returns a `play` screen whose state `toEqual` the original, at the same action point.
  - `UC-WEB-003b` (update the existing test): `chooseEraName(..., gameText.buildings, gameText.famousConsorts)` gives a state with one consort, `rank` 'huanghou', whose `id` is in `famousConsorts`.
  - `render.test.ts` `UC-WEB-004c` / `UC-WEB-023a` : the map markup has `#open-harem` with `left:50%;top:22%`, not `disabled`, labelled 後宮, and no `data-palace` attribute; `palaceMap.test.ts` checks `HAREM_ANCHOR` lies strictly between the `yuhuayuan` and `yangxin` anchors' `y`.
  - `UC-WEB-023c`: with consorts ranked `xiunv` (id x, name 甲乙) then `huanghou` (id y, name 丙丁), the 皇后 button `consort-y` comes before `consort-x`, labelled `formatConsortTitle('huanghou', '丙丁')`; the screen has the header (`#game-header`) and `<h2>後宮</h2>`; a consort named `<b>` renders `&lt;b&gt;`.
  - `UC-WEB-023d`: every `[data-consort]` button has `disabled`; `#close-harem` reads 返回.
- [ ] **Step 2: Run** `npx vitest run packages/web` — expect FAIL.
- [ ] **Step 3: Implement** the anchor, screen, transitions, render (add `case 'harem'` to `renderScreen`), and `main.ts` handlers: `#open-harem` → `openHarem`, `#close-harem` → `closeHarem`; pass `gameText.famousConsorts` to both `chooseEraName` calls.
- [ ] **Step 4: CSS.** Give `#map-stage #open-harem` the same rules as `#map-stage button[data-palace]` and its `:hover` (extend those selectors). Style `#consort-list` as a vertical column of buttons with a gap, reusing existing button styles; the disabled look is the one already used for disabled buttons.
- [ ] **Step 5: Screenshots.** In `packages/web/screenshots.json`, change `palace-map`'s description to 「宮城地圖：頂端半透明橫幅、宮城圖上的五座宮殿按鈕（含宣政殿）與後宮按鈕，圖下無輿圖按鈕」 and add after it:
  ```json
  { "name": "harem", "description": "後宮畫面：頂端橫幅、標題、停用的皇后按鈕與返回按鈕",
    "steps": [ { "click": "#start" }, { "click": "#era-suggestion-0" }, { "click": "#open-harem" }, { "waitFor": "#harem" } ] }
  ```
- [ ] **Step 6: Run** `npx vitest run packages/web` — expect PASS. Some existing `screen.test.ts` expectations that depend on the random sequence after game start (for example 舉薦 or exam results from a `chooseEraName` game) may change because the 皇后 draw uses two numbers; update those expected values only, never the behaviour checked.
- [ ] **Step 7:** Mark UC-WEB-023 `implemented`.
- [ ] **Step 8: Commit** `feat(web): 後宮 button and screen (UC-WEB-023)`.

### Task 4: whole repo — verify

- [ ] **Step 1: Run** `npm run verify` — expect PASS.
