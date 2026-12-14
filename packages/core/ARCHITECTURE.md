# core

Owns game state and rules. It has no DOM dependency and takes randomness only from `nextRandom`. Every rule is a pure function from a `GameState` to a new `GameState`. A `GameState` is plain, serializable data (numbers, strings, booleans, plain objects, arrays), so a later slice can save it as JSON.

Behaviour is described in `USE_CASES.md`, as the `UC-CORE-*` use cases.

## State
```mermaid
classDiagram
  class GameState {
    number schemaVersion
    number seed
    number rngState
    string eraName
    number turn
    number actionPoint
    Location location
    StatValues stats
    StatValues turnDeltas
    NationStatValues nation
    RegionState[] regions
    Official[] officials
    Recommendation or null recommendation
    Exam or null exam
    Works works
    Revenue revenue
    Rites rites
    Army army
    Consort[] consorts
    boolean dead
  }
  class Consort {
    string id
    string name
    number baseAge
    ConsortRankId rank
    number favor
    number or null giftedTurn
    number or null rankChangedTurn
  }
  class ConsortData {
    string id
    string name
  }
  class Army {
    number soldiers
    number training
    number or null conscriptedTurn
    number or null drillStartTurn
    Legion[] legions
    number legionsFormed
  }
  class Legion {
    string id
    string name
    string general
    number soldiers
    number training
    string region
    number or null movedTurn
    string[] or null route
  }
  class Rites {
    number or null sacrificeTurn
  }
  class Revenue {
    TaxLevelId taxLevel
    number or null leviedTurn
  }
  class Works {
    number artisans
    number or null recruitedTurn
    BuildingState[] buildings
  }
  class BuildingState {
    string id
    number required
    number progress
    number assigned
  }
  class BuildingData {
    string id
    number required
  }
  class Official {
    string id
    string name
    OfficialStatValues stats
    PostId or null post
    string or null notable
  }
  class Recommendation {
    number turn
    Candidate or null candidate
  }
  class Candidate {
    string name
    OfficialStatValues stats
    string or null notable
  }
  class Exam {
    number turn
    Candidate[] or null candidates
  }
  class NotableData {
    string id
    string name
    NotableType type
    OfficialStatValues stats
    NotableGate gate
  }
  class NamePool {
    string[] surnames
    string[] givenNames
    string[] reserved
  }
  class RegionState {
    string id
    string owner
    RegionStatValues stats
  }
  class RegionData {
    string id
    string owner
    GridCell cell
    RegionStatValues start
    boolean capital
  }
  class GridCell {
    number x
    number y
  }
  GameState "1" *-- "many" RegionState
  RegionData ..> RegionState : createInitialState copies
  RegionData "1" *-- "1" GridCell
  GameState "1" *-- "many" Official
  NamePool ..> Official : createInitialState draws names
  GameState "1" *-- "0..1" Recommendation
  Recommendation "1" *-- "0..1" Candidate
  NotableData ..> Candidate : recommend draws
  Candidate ..> Official : acceptCandidate adds
  GameState "1" *-- "0..1" Exam
  Exam "1" *-- "many" Candidate
  NotableData ..> Exam : holdExam draws
  Exam ..> Official : confirmExam adds
  GameState "1" *-- "1" Works
  Works "1" *-- "many" BuildingState
  BuildingData ..> BuildingState : createInitialState copies
  GameState "1" *-- "1" Revenue
  GameState "1" *-- "1" Rites
  GameState "1" *-- "1" Army
  Army "1" *-- "many" Legion
  Legion ..> Official : general is an official ID
  Legion ..> RegionState : region and route are region IDs
  GameState "1" *-- "many" Consort
  ConsortData ..> Consort : createInitialState draws the 皇后
```

`StatValues` is `Record<EmperorStatId, number>`, `NationStatValues` is `Record<NationStatId, number>`, `RegionStatValues` is `Record<RegionStatId, number>`, and `OfficialStatValues` is `Record<OfficialStatId, number>`. `PostId` is a string (see "Posts"). `TaxLevelId` is one of `TAX_LEVEL_IDS` and `ConsortRankId` one of `CONSORT_RANK_IDS` (see "Registries"). `Location` is `'map' | PalaceId`.

- `schemaVersion` goes up whenever the shape of `GameState` changes. There are no saves yet, so nothing migrates.
- `turn` counts half-seasons since ascension. `0` is 元年 春上.
- `actionPoint` is an index into `ACTION_POINTS`.
- `location` is `'map'` or a `PalaceId`.
- `stats` holds every stat owned by the emperor.
- `turnDeltas` adds up the applied emperor stat changes of the current turn. It resets when the turn ends.
- `nation` holds every stat owned by the nation.
- `regions` holds one entry per region, in the order of the region data passed to `createInitialState`. The player's regions have owner `PLAYER_OWNER`. Any other owner is a foreign power. Grid cells, and so neighbours, are static data and are not stored in the state.
- `officials` holds every official, in the order they were generated. IDs are unique and never reused. `post` is the `PostId` the official holds, or `null` when they hold none; they are 賦閑 when it is `null` and they lead no 軍團 (`isIdleOfficial`). At most one official holds each post. Who holds a post is found by searching `officials`; it is not stored twice. `notable` is the 名臣 ID of a 名臣, or `null` for an ordinary official; whether a 名臣 is at court is found by searching `officials`.
- `recommendation` is the last 舉薦: the `turn` it was used in, and the `candidate` waiting for a decision, or `null` once accepted or declined. It is `null` until the first 舉薦. 舉薦 is used this half-season when its `turn` equals `turn`.
- `exam` is the last 開科取士: the `turn` it was held in, and the `candidates` waiting for confirmation, or `null` once confirmed. It is `null` until the first exam. An exam has been held this reign year when the reign year of its `turn` equals the current one.
- `works` holds 工部's state. `artisans` is the nation's total 工匠. `recruitedTurn` is the `turn` of the last 徵召, or `null` before the first; 徵召 is used this half-season when it equals `turn`. `buildings` holds one entry per building, in the order of the building data passed to `createInitialState`: its `id`, its `required` manpower in 工匠·半季 (copied from the data), its `progress` so far, and the 工匠 `assigned` to it now. Idle 工匠 (`artisans` minus the sum of `assigned`) and each building's status are derived, not stored.
- `revenue` holds 戶部's state. `taxLevel` is the national tax rate, a `TaxLevelId`; a new game starts at `'normal'` (平). `leviedTurn` is the `turn` of the last 額外徵稅, or `null` before the first; 額外徵稅 is used this half-season when it equals `turn`. The rules live in `src/rules/revenue.ts`.
- `rites` holds 禮部's state, typed `Rites` in `src/model/rites.ts`. `sacrificeTurn` is the `turn` of the last 祭祀, or `null` before the first. 祭祀 has been held this reign year when the reign year of `sacrificeTurn` equals the current one (`sacrificedThisYear`), the same pattern as `exam.turn`; nothing resets it. 祭祀 was held during the current 早朝 when it equals `turn`, which `returnToMap` reads to decide whether 午 is spent too. A later disaster system reads `sacrificedThisYear`. The rules live in `src/rules/rites.ts`.
- `army` holds 兵部's state, typed `Army` in `src/model/army.ts`. `soldiers` is the nation's one soldier count (not per region); a new game starts at `BALANCE.army.startingSoldiers`. `training` is the army's training value, a whole number from 0 to `BALANCE.army.maxTraining`; a new game starts at `BALANCE.army.startingTraining`. `conscriptedTurn` is the `turn` of the last 徵召士兵, or `null` before the first; 徵召士兵 is used this half-season when it equals `turn`. `drillStartTurn` is the `turn` the last 操練軍隊 started in, or `null` before the first. The half-seasons of drill left (`drillTurnsLeft`) are derived from it and `BALANCE.army.drillTurns`, not stored. The rules live in `src/rules/army.ts`. `soldiers` and `training` are the national pool only. `legions` holds every 軍團 that exists, typed `Legion` in `src/model/army.ts`, in the order they were formed; a disbanded 軍團 is removed. `legionsFormed` counts every 軍團 ever formed and gives the next ID, so IDs are never reused. In a `Legion`, `general` is the ID of the leading official, `region` the region it is in now, `movedTurn` the `turn` of its last move or `null`, and `route` is `null` while it is stationed, or, while it is returning, the region IDs still to enter, ending with the capital. Whether an official is 賦閑 is derived: no post and no `Legion.general` equal to their ID. The 軍團 rules live in `src/rules/legions.ts`.
- `consorts` holds every consort of the 後宮, typed `Consort` in `src/model/consorts.ts`, in the order they joined. `id` is the 名妃 ID for a 名妃, so whether a 名妃 is in the 後宮 is found by searching `consorts`, the way `Official.notable` works. `baseAge` is the consort's age in 元年; the current age is derived. `rank` is the 位分, a `ConsortRankId`; at most one consort holds `EMPRESS_RANK`. `favor` is the 寵愛, within the `favor` bounds of `STAT_REGISTRY`. `giftedTurn` is the `turn` of her last 賞賜 and `rankChangedTurn` the `turn` of her last 位分 change, each `null` before the first; each is used this half-season when it equals `turn`, the same pattern as `revenue.leviedTurn`. The rules live in `src/rules/consorts.ts`.
- `dead` is set when the emperor dies. A dead state accepts no action.

Derived values are never stored:
- age = `BALANCE.ascensionAge + floor(turn / BALANCE.turnsPerYear)`
- a consort's age = `baseAge + floor(turn / BALANCE.turnsPerYear)` (`consortAge`)
- reign year = `floor(turn / BALANCE.turnsPerYear) + 1` (元年 is 1)
- half-season = `HALF_SEASONS[turn % BALANCE.turnsPerYear]`

## Region data
`core` does not hold the region list. `content` does, and passes it to `createInitialState` through this interface:

```ts
const PLAYER_OWNER = 'player';
interface GridCell { x: number; y: number } // column and row on the world grid; x grows east, y grows south
interface RegionData {
  id: string;
  owner: string;
  cell: GridCell;
  start: RegionStatValues;
  capital?: boolean; // true only for the player's capital region
}
interface RegionState { id: string; owner: string; stats: RegionStatValues }
```

`createInitialState` copies each entry's `id`, `owner` and `start` into a `RegionState`, keeping the order. It does not copy `cell` or `capital`. `capitalRegion(regions)` in `src/rules/regions.ts` finds the capital from the region data, the way `regionNeighbours` finds neighbours. Rules that need cells or the capital (the 軍團 rules) take the region data as an argument. The turn-end march needs neither, because a returning 軍團 carries its route. Adding a region means adding one data entry; no `core` code changes.

The world is a grid of square cells. Each region fills one cell, and no two regions share one (`content` checks this). Cells with no region are empty. Neighbours are derived, never listed: two regions are neighbours when their cells share an edge, so a region has at most four. `regionNeighbours(regions, id)` in `src/rules/regions.ts` computes them from the region data, since cells are not in the state. Owners are plain strings: `core` knows only `PLAYER_OWNER`, and the list of foreign nations, with their names and colours, lives in `content`. Rules that skip foreign regions (taxes, 民心, population, 工匠 and 士兵, regional posts) test `owner !== PLAYER_OWNER`, so foreign regions stay unchanged.

## Name pool
`core` does not hold names. `content` passes a `NamePool` to `createInitialState`:

```ts
interface NamePool {
  surnames: readonly string[];
  givenNames: readonly string[];
  reserved: readonly string[]; // full names never generated, such as 名臣
}
```

The name-drawing helper in `src/rules/officials.ts` takes the pool and the names already taken, so later rules that add officials reuse it. Reserving a name means adding it to `reserved`; no `core` code changes.

## 名臣 data
`core` does not hold the 名臣 list. `content` does, and passes it to `recommend` through this interface, in `src/model/notables.ts`:

```ts
type NotableType = 'civil' | 'military' | 'both'; // 文, 武, 文武
interface NotableGate { stat: EmperorStatId; min: number }
interface NotableData {
  id: string;
  name: string;
  type: NotableType;
  stats: OfficialStatValues;
  gate: NotableGate;
}
interface Candidate { name: string; stats: OfficialStatValues; notable: string | null }
interface Recommendation { turn: number; candidate: Candidate | null }
```

`Exam` lives in `src/model/exam.ts`:

```ts
interface Exam { turn: number; candidates: Candidate[] | null }
```

`recommend` and `holdExam` share one candidate-drawing helper in `src/rules/recommend.ts`. It takes the 名臣 types allowed, the 名臣 to leave out, the names taken and the ordinary stat table. Adding a 名臣 means adding one data entry and nothing in `core`. `content` also puts every 名臣 name in `NamePool.reserved`, so generated officials never take one.

## Building data
`core` does not hold the building list. `content` does, and passes it to `createInitialState` through this interface, in `src/model/works.ts`:

```ts
interface BuildingData { id: string; required: number } // required: 工匠·半季
interface BuildingState { id: string; required: number; progress: number; assigned: number }
interface Works { artisans: number; recruitedTurn: number | null; buildings: BuildingState[] }
type BuildingStatus = 'not-started' | 'in-progress' | 'completed';
```

`createInitialState` copies each entry's `id` and `required` into a `BuildingState` with `progress` and `assigned` at 0, keeping the order, the way it copies regions. The turn loop reads `required` from the state, so `takeAction` needs no content. Adding a building means adding one data entry; no `core` code changes. The 工匠 and building rules live in `src/rules/works.ts`.

## 名妃 data
`core` does not hold the 名妃 list. `content` does, and passes it to `createInitialState` through this interface, in `src/model/consorts.ts`:

```ts
const CONSORT_RANK_IDS = [/* 位分, highest first */] as const;
type ConsortRankId = (typeof CONSORT_RANK_IDS)[number];
const EMPRESS_RANK: ConsortRankId; // 皇后, the first entry of CONSORT_RANK_IDS
interface ConsortData { id: string; name: string } // a 名妃
interface Consort { id: string; name: string; baseAge: number; rank: ConsortRankId; favor: number; giftedTurn: number | null; rankChangedTurn: number | null }
const CONSORT_VISIT_IDS = ['chat', 'night'] as const; // 閒談, 侍寢
type ConsortVisitId = (typeof CONSORT_VISIT_IDS)[number];
```

`createInitialState` draws the 皇后 from a stream derived from the seed (`seed ^ constant`), leaving `rngState` untouched like the buildings, with the drawing helper in `src/rules/consorts.ts`. The helper takes the 名妃 list and the consorts already in the 後宮, and leaves those out, so 選妃 (UC-CORE-008) can reuse it. Adding a 名妃 means adding one data entry; no `core` code changes.

## Spending an action point
`takeAction` and `visitConsort` both spend the current action point through one helper in `src/rules/turn.ts` (`spendActionPoint`). It takes the state with the action's effects already applied, puts the player on the map at the next action point, and runs the death check and, after the last action point, the turn end (UC-CORE-012f). A later rule that spends an action point outside a palace reuses it.

## Posts
Posts are derived, not stored: `listPosts(state)` builds them from the post registries and the player's regions. A `PostId` is one of:
- a `CentralPostId`, such as `chancellor`;
- `<MinistryDepartmentId>-<MinistryRankId>`, such as `personnel-minister`;
- `<region id>-<RegionOfficeId>`, such as `guanzhong-governor`.

Region IDs must not equal a `MinistryDepartmentId` or a `CentralPostId`, so the three forms never collide.

```ts
type PostId = string;
type PostInfo =
  | { id: PostId; group: 'central'; office: CentralPostId }
  | { id: PostId; group: 'ministry'; department: MinistryDepartmentId; rank: MinistryRankId }
  | { id: PostId; group: 'region'; region: string; office: RegionOfficeId };
interface Official { id: string; name: string; stats: OfficialStatValues; post: PostId | null; notable: string | null }
```

## Registries
Registries are data. Adding a stat, palace, action, department or court option means adding an entry to its registry and its text in `content`. `content` keys its text by these IDs.

| Registry | Holds |
|---|---|
| `STAT_REGISTRY` | Every stat, with its owner (emperor, nation, region, official or consort) and its bounds. `EMPEROR_STAT_IDS`, `NATION_STAT_IDS`, `REGION_STAT_IDS`, `OFFICIAL_STAT_IDS` and `CONSORT_STAT_IDS` list each owner's stats, and `STAT_IDS` lists all of them. |
| `CONSORT_RANK_IDS` | The 位分, highest first, in `src/model/consorts.ts`. `EMPRESS_RANK` is the first. |
| `CONSORT_VISIT_IDS` | The interactions that spend an action point (閒談, 侍寢), in `src/model/consorts.ts`. Each one's 寵愛 gain is in `BALANCE.consorts`. |
| `HALF_SEASONS` | The half-seasons of a year, in order |
| `ACTION_POINTS` | The action points of a turn, in order |
| `CATALOG.palaces` | Each palace and the actions it offers |
| `CATALOG.actions` | Each action and the action points it is allowed in |
| `DEPARTMENTS` | Each court department (`DEPARTMENT_IDS`) and the court options it lists (`COURT_OPTION_IDS`), in `src/model/court.ts`. |
| `COURT_PALACE_ID`, `COURT_ACTION_POINT` | The palace that holds 早朝, and the only action point it is open in, in `src/model/catalog.ts` |
| `TAX_LEVEL_IDS` | The tax levels, lightest to heaviest, in `src/model/revenue.ts`. Each level's tax multiplier and 民心 change are in `BALANCE.tax.levels`. |
| `CENTRAL_POST_IDS`, `MINISTRY_DEPARTMENT_IDS`, `MINISTRY_RANKS`, `REGION_OFFICES` | The post registries, in `src/model/officials.ts`. `MINISTRY_DEPARTMENT_IDS` is the six 部 of `DEPARTMENT_IDS`, without 內閣. |

Registry order is the display order. Infinite bounds are never stored in a `GameState`.

## Balance
Every tunable number lives in `BALANCE` in `src/model/balance.ts`. Docs refer to its keys, never to its values.

## Interface
```ts
type ActionRejection = 'dead' | 'not-in-palace' | 'not-offered' | 'not-allowed-now';
type AppointRejection = 'not-in-court' | 'region-not-owned' | 'unknown-post' | 'unknown-official' | 'not-idle';
type AppointOutcome =
  | { ok: false; reason: AppointRejection; state: GameState }
  | { ok: true; state: GameState };
type RecommendRejection = 'not-in-court' | 'already-used';
type CandidateRejection = 'not-in-court' | 'no-candidate';
type RecommendOutcome =
  | { ok: false; reason: RecommendRejection; state: GameState }
  | { ok: true; state: GameState; candidate: Candidate };
type CandidateOutcome =
  | { ok: false; reason: CandidateRejection; state: GameState }
  | { ok: true; state: GameState };
type HoldExamRejection = 'not-in-court' | 'not-exam-year' | 'already-held';
type ConfirmExamRejection = 'not-in-court' | 'no-candidates' | 'unknown-candidate';
type HoldExamOutcome =
  | { ok: false; reason: HoldExamRejection; state: GameState }
  | { ok: true; state: GameState; candidates: Candidate[] };
type ConfirmExamOutcome =
  | { ok: false; reason: ConfirmExamRejection; state: GameState }
  | { ok: true; state: GameState };
interface StatChange { stat: StatId; amount: number }
interface RegionChange { region: string; changes: StatChange[] }
type WorksRejection = 'not-in-court' | 'already-used' | 'invalid-count' | 'unknown-building' | 'completed' | 'not-enough-idle';
type WorksOutcome =
  | { ok: false; reason: WorksRejection; state: GameState }
  | { ok: true; state: GameState };
type RevenueRejection = 'not-in-court' | 'unknown-level' | 'already-used';
type RevenueOutcome =
  | { ok: false; reason: RevenueRejection; state: GameState }
  | { ok: true; state: GameState; amount: number }; // taels gained; 0 for setTaxLevel
interface Rites { sacrificeTurn: number | null }
type RitesRejection = 'not-in-court' | 'already-held';
type RitesOutcome =
  | { ok: false; reason: RitesRejection; state: GameState }
  | { ok: true; state: GameState };
interface Army { soldiers: number; training: number; conscriptedTurn: number | null; drillStartTurn: number | null; legions: Legion[]; legionsFormed: number }
interface Legion { id: string; name: string; general: string; soldiers: number; training: number; region: string; movedTurn: number | null; route: string[] | null }
type ArmyRejection = 'not-in-court' | 'already-used' | 'invalid-count' | 'already-drilling';
type ArmyOutcome =
  | { ok: false; reason: ArmyRejection; state: GameState }
  | { ok: true; state: GameState };
type LegionRejection =
  | 'not-in-court' | 'no-capital' | 'capital-occupied' | 'unknown-official' | 'not-idle' | 'invalid-count' | 'invalid-name' | 'name-taken'
  | 'unknown-legion' | 'returning' | 'already-moved' | 'not-neighbour' | 'not-owned' | 'occupied' | 'no-route';
type LegionOutcome =
  | { ok: false; reason: LegionRejection; state: GameState }
  | { ok: true; state: GameState };
interface EconomyReport { taxIncome: number; upkeep: number; wages: number; soldierWages: number; legionWages: number; regionChanges: RegionChange[] }
interface TurnEnd { aging: number; totals: StatChange[]; economy: EconomyReport; completed: string[]; training: number | null }
type ActionOutcome =
  | { ok: false; reason: ActionRejection; state: GameState }
  | { ok: true; state: GameState; changes: StatChange[]; turnEnd: TurnEnd | null };
type ConsortRejection =
  | 'dead' | 'not-on-map' | 'unknown-consort'
  | 'already-gifted' | 'cannot-afford'
  | 'already-ranked' | 'unknown-rank' | 'same-rank' | 'empress-taken';
type ConsortVisitOutcome =
  | { ok: false; reason: ConsortRejection; state: GameState }
  | { ok: true; state: GameState; favor: number; turnEnd: TurnEnd | null }; // favor: applied 寵愛 change
type ConsortOutcome =
  | { ok: false; reason: ConsortRejection; state: GameState }
  | { ok: true; state: GameState; favor: number }; // applied 寵愛 change; 0 for setConsortRank

function createInitialState(seed: number, eraName: string, regions: readonly RegionData[], names: NamePool, buildings?: readonly BuildingData[], famousConsorts?: readonly ConsortData[]): GameState; // buildings and famousConsorts default to []
function consortAge(state: Pick<GameState, 'turn'>, consort: Consort): number;
function consortsByRank(state: Pick<GameState, 'consorts'>): Consort[]; // highest 位分 first, joining order within a 位分
function visitConsort(state: GameState, consortId: string, visit: ConsortVisitId): ConsortVisitOutcome;
function canBestowGift(state: GameState, consortId: string): boolean;
function bestowGift(state: GameState, consortId: string): ConsortOutcome;
function canSetConsortRank(state: GameState, consortId: string, rank: ConsortRankId): boolean;
function setConsortRank(state: GameState, consortId: string, rank: ConsortRankId): ConsortOutcome;
function canEnterPalace(state: GameState, palaceId: PalaceId): boolean;
function isMorningCourt(state: GameState): boolean;
function listPosts(state: GameState): PostInfo[];
function appointOfficial(state: GameState, postId: PostId, officialId: string): AppointOutcome;
function canRecommend(state: GameState): boolean;
function recommend(state: GameState, notables: readonly NotableData[], names: NamePool): RecommendOutcome;
function acceptCandidate(state: GameState): CandidateOutcome;
function declineCandidate(state: GameState): CandidateOutcome;
function isExamYear(state: Pick<GameState, 'turn'>): boolean;
function nextExamYear(state: Pick<GameState, 'turn'>): number;
function canHoldExam(state: GameState): boolean;
function holdExam(state: GameState, notables: readonly NotableData[], names: NamePool): HoldExamOutcome;
function confirmExam(state: GameState, picks: readonly number[]): ConfirmExamOutcome;
function freePopulation(state: GameState): number;
function maxRecruit(state: GameState): number;
function idleArtisans(state: GameState): number;
function canRecruit(state: GameState): boolean;
function recruitArtisans(state: GameState, count: number): WorksOutcome;
function releaseArtisans(state: GameState, count: number): WorksOutcome;
function assignArtisans(state: GameState, buildingId: string, count: number): WorksOutcome;
function buildingStatus(building: BuildingState): BuildingStatus;
function halfSeasonsToFinish(building: BuildingState): number | null;
function regionTax(stats: RegionStatValues, level?: TaxLevelId): number; // level defaults to 'normal'
function expectedTax(state: GameState, level?: TaxLevelId): { region: string; tax: number }[]; // level defaults to state.revenue.taxLevel
function nextCollection(state: Pick<GameState, 'turn'>): HalfSeasonId;
function setTaxLevel(state: GameState, level: TaxLevelId): RevenueOutcome;
function levyAmount(state: GameState): number;
function canLevy(state: GameState): boolean;
function levy(state: GameState): RevenueOutcome;
function regionNeighbours(regions: readonly RegionData[], id: string): string[]; // IDs of the regions whose cell shares an edge with id's cell, in data order; [] for an unknown id
function sacrificedThisYear(state: Pick<GameState, 'turn' | 'rites'>): boolean;
function canHoldSacrifice(state: GameState): boolean;
function holdSacrifice(state: GameState): RitesOutcome;
function maxConscript(state: GameState): number;
function canConscript(state: GameState): boolean;
function conscriptSoldiers(state: GameState, count: number): ArmyOutcome;
function releaseSoldiers(state: GameState, count: number): ArmyOutcome;
function drillTurnsLeft(state: Pick<GameState, 'turn' | 'army'>): number; // 0 when no drill is running
function canDrill(state: GameState): boolean;
function startDrill(state: GameState): ArmyOutcome;
function capitalRegion(regions: readonly RegionData[]): string | null;
function isIdleOfficial(state: Pick<GameState, 'officials' | 'army'>, officialId: string): boolean;
function legionSoldiers(state: Pick<GameState, 'army'>): number; // every 軍團's soldiers together
function maxLegionSoldiers(state: Pick<GameState, 'army'>): number;
function isValidLegionName(name: string): boolean;
function drawLegionNameSuggestions(state: Pick<GameState, 'rngState' | 'army'>, pool: readonly string[], count?: number): string[];
function stationedLegion(state: Pick<GameState, 'army'>, regionId: string): Legion | undefined;
function findLegion(state: Pick<GameState, 'army'>, legionId: string): Legion | undefined;
function canFormLegion(state: GameState, regions: readonly RegionData[]): boolean;
function formLegion(state: GameState, regions: readonly RegionData[], generalId: string, count: number, name: string): LegionOutcome;
function legionMoves(state: GameState, regions: readonly RegionData[], legionId: string): string[];
function moveLegion(state: GameState, regions: readonly RegionData[], legionId: string, regionId: string): LegionOutcome;
function recallRoute(state: GameState, regions: readonly RegionData[], legionId: string): string[] | null;
function canRecall(state: GameState, regions: readonly RegionData[], legionId: string): boolean;
function recallLegion(state: GameState, regions: readonly RegionData[], legionId: string): LegionOutcome;
function settleEconomy(
  nation: NationStatValues,
  regions: readonly RegionState[],
  nextHalfSeason: HalfSeasonId,
  artisans?: number, // defaults to 0
  taxLevel?: TaxLevelId, // defaults to 'normal'
  soldiers?: number, // defaults to 0
  legionSoldiers?: number, // defaults to 0
): { nation: NationStatValues; regions: RegionState[]; report: EconomyReport };
```

`turnEnd` is set when the action ended the turn, including when the emperor then dies of age. It is `null` when the emperor dies from the action itself. `aging` is the 健康 lost to age, as a positive number. `totals` holds emperor stats only.

`economy.taxIncome`, `economy.upkeep`, `economy.wages`, `economy.soldierWages` and `economy.legionWages` are positive numbers of taels (`taxIncome` is 0 outside collections, `wages` is the 工匠 wages and 0 without 工匠, `soldierWages` is the pool's soldier wages and 0 without pool soldiers, `legionWages` is the 軍團 wages and 0 without 軍團). `regionChanges` lists, in region order, each region with a non-zero applied change, and its changes in registry order. `completed` lists the IDs of the buildings completed at this turn end, in building order. `training` is the training gained from 操練軍隊 at this turn end (0 when already at the cap), or `null` when no drill was running in the half-season that ended. When the emperor dies of age, `economy` is `{ taxIncome: 0, upkeep: 0, wages: 0, soldierWages: 0, legionWages: 0, regionChanges: [] }`, `completed` is `[]` and `training` is `null`.
