# core use cases

Status is `planned` or `implemented`. An `implemented` use case must be referenced by a test; once split, each sub-case must be. Structure is in `ARCHITECTURE.md`. Exact numbers are in `BALANCE` (`src/model/balance.ts`), and this file names the keys only.

Every action below that is "rejected" leaves the state unchanged, and its checks run in the order listed. "Outside 早朝" includes when the emperor is dead. Nothing inside 宣政殿 draws random numbers or uses an action point unless it says so.

| ID | Use case | Status |
|---|---|---|
| UC-CORE-001 | 皇帝起始屬性：健康、學識、才藝、魄力 | implemented |
| UC-CORE-002 | 與妃嬪互動：閒談、侍寢、賞賜與晉退位分 | planned |
| UC-CORE-003 | 舉行早朝：只在朝時進入宣政殿，耗用該行動點 | implemented |
| UC-CORE-004 | 任命官員：官員、官位、賦閑與任命 | implemented |
| UC-CORE-005 | 處理政事 | planned |
| UC-CORE-006 | 發生並處理戰爭 | planned |
| UC-CORE-007 | 觸發特殊事件 | planned |
| UC-CORE-008 | 選妃，或經由事件納妃 | planned |
| UC-CORE-009 | 誕育子嗣 | planned |
| UC-CORE-010 | 教導皇子女 | planned |
| UC-CORE-011 | 選定年號：候選年號與自訂年號驗證 | implemented |
| UC-CORE-012 | 半季回合：在宮殿以行動點執行行動 | implemented |
| UC-CORE-013 | 年老衰弱與駕崩 | implemented |
| UC-CORE-014 | 地域：本朝與外國地域、輿圖格位與相鄰 | implemented |
| UC-CORE-015 | 國庫：收稅、用度、工錢、兵餉與虧空 | implemented |
| UC-CORE-016 | 每年人口隨民心與富庶增減 | implemented |
| UC-CORE-017 | 舉薦人選：每次早朝一次，錄用或婉拒 | implemented |
| UC-CORE-018 | 開科取士：每科一次，自應試者中擇人錄取 | implemented |
| UC-CORE-019 | 工匠：徵召、遣散與可徵人口 | implemented |
| UC-CORE-020 | 營建工程：指派工匠直至落成 | implemented |
| UC-CORE-021 | 調整賦稅：五等稅率影響稅入與民心 | implemented |
| UC-CORE-022 | 額外徵稅：每次早朝一次，民心大降 | implemented |
| UC-CORE-023 | 祭祀：每個在位年一次，耗國庫並耗用午時 | implemented |
| UC-CORE-024 | 士兵：徵召、解甲歸田與兵餉 | implemented |
| UC-CORE-025 | 操練軍隊：預付國庫，為期一年，訓練漸升 | implemented |
| UC-CORE-026 | 組建軍團：自全國兵員抽調，賦閑官員為將，駐紮京師 | implemented |
| UC-CORE-027 | 調兵遣將：移駐相鄰本朝地域，招回後行軍返京解散 | implemented |
| UC-CORE-028 | 後宮：妃嬪名冊，開局冊立皇后 | implemented |

## UC-CORE-001 Starting state
- **UC-CORE-001a Starting stats:** Each emperor stat starts at `BALANCE.startingStats.min`. The rest of `BALANCE.startingStats.budget` is split by seeded weights, capped at `BALANCE.startingStats.max`, so the stats always add up to the budget.
- **UC-CORE-001b New game:** A new game starts at 元年 春上, at 朝, on the map. The same seed always gives the same starting state.

## UC-CORE-002 與妃嬪互動
- **UC-CORE-002a 閒談:** `visitConsort` with 閒談 raises the consort's 寵愛 by its entry in `BALANCE.consorts.visitFavor`. It spends the current action point like an action (UC-CORE-012e): the player is on the map at the next action point, and the turn ends after the last one (UC-CORE-012f).
- **UC-CORE-002b 侍寢:** 侍寢 works like 閒談, but its `BALANCE.consorts.visitFavor` entry is larger.
- **UC-CORE-002c At 朝:** 閒談 and 侍寢 are allowed at any action point. Used at 朝, they spend 朝, so there is no 早朝 that half-season.
- **UC-CORE-002d Variance:** Every 寵愛 gain gets the seeded variance of UC-CORE-012e, then is clamped to 寵愛's bounds. The applied change is reported.
- **UC-CORE-002e 賞賜:** `bestowGift` takes `BALANCE.consorts.giftCost` from 國庫 and raises 寵愛 by `BALANCE.consorts.giftFavor`, the largest gain. It uses no action point.
- **UC-CORE-002f 賞賜 limit:** `canBestowGift` is true once per consort per half-season, while 國庫 holds at least the cost.
- **UC-CORE-002g Changing 位分:** `setConsortRank` sets the consort to any other 位分, higher or lower, once per consort per half-season. It uses no action point and leaves 寵愛 unchanged.
- **UC-CORE-002h 皇后 seat:** Promotion to 皇后 is allowed only while no consort is 皇后. The 皇后 may be demoted, leaving the seat empty, and anyone may fill it later.
- **UC-CORE-002i Rank check:** `canSetConsortRank` tells whether a 位分 can be set now, following UC-CORE-002g and UC-CORE-002h.
- **UC-CORE-002j Interaction rejected:** Any interaction, when the emperor is dead, the player is not on the map, or the consort is unknown.
- **UC-CORE-002k 賞賜 rejected:** Already given to her this half-season, or 國庫 below the cost.
- **UC-CORE-002l 位分 change rejected:** Already changed for her this half-season, an unknown 位分, her current 位分, or 皇后 while another consort holds it.

## UC-CORE-003 早朝
- **UC-CORE-003a Only at 朝:** 宣政殿 can be entered only at 朝, the first action point of each half-season.
- **UC-CORE-003b Spends 朝:** Being in 宣政殿 is 早朝. The clock stays on 朝 inside, and leaving puts the player on the map at 午, so there is at most one 早朝 per half-season.
- **UC-CORE-003c After 祭祀:** If 祭祀 was held during this 早朝 (UC-CORE-023), leaving puts the player at 夕 instead.

## UC-CORE-004 Officials and appointments
- **UC-CORE-004a Posts:** `listPosts` gives 中樞 posts, then each 部's 尚書 and 侍郎, then the 知州 and 總兵 of each region the player owns, in that order.
- **UC-CORE-004b Starting court:** A new game generates one ordinary official per post, plus `BALANCE.officials.startingIdle` 賦閑 ones. Each official has four stats and at most one post.
- **UC-CORE-004g 賦閑:** An official is 賦閑 when they hold no post and lead no 軍團. `isIdleOfficial` tells whether one is, and is false for an unknown ID.
- **UC-CORE-004c Official stats:** Each stat is drawn from `BALANCE.officials.ordinary`, or from `BALANCE.officials.outlier` for an outlier (chance `outlierChance`). Stats never change and have no effect yet.
- **UC-CORE-004d Names:** Names are a surname plus a given name from content's pool, unique in the game and never reserved. If the pool runs out, starting a game throws.
- **UC-CORE-004e Appointing:** `appointOfficial` puts a 賦閑 official into a post during 早朝, as often as wanted. The previous holder becomes 賦閑. There is no dismissal yet.
- **UC-CORE-004f Appointment rejected:** Outside 早朝, a region post the player doesn't own, an unknown post, an unknown official, or an official who isn't 賦閑, including a 將軍.

## UC-CORE-011 年號
- **UC-CORE-011a Valid 年號:** `isValidEraName` is true only for exactly two Han characters. It does not trim.
- **UC-CORE-011b Suggestions:** `drawEraNameSuggestions` draws distinct names from content's pool with the seed, without changing the game's `rngState`.

## UC-CORE-012 Turn loop
- **UC-CORE-012a Palaces:** Each palace offers its own actions, in catalog order. A palace may offer none, like 宣政殿. `DEPARTMENTS` lists each court department's options.
- **UC-CORE-012b Open palaces:** `canEnterPalace` is true when the emperor is alive, on the map, and the palace exists and is open now. Every palace but 宣政殿 is always open.
- **UC-CORE-012c Moving:** Entering a palace and returning to the map change only the location and use no action point, except for 宣政殿 (UC-CORE-003).
- **UC-CORE-012d Action rejected:** When dead, on the map, the palace doesn't offer it, or it isn't allowed at this action point.
- **UC-CORE-012e Actions:** An action applies its effects from `BALANCE.actions`, with seeded variance up to `BALANCE.actionVariance` on the first one. Stats are clamped, the applied changes are reported, and the player returns to the map at the next action point.
- **UC-CORE-012f Turn end:** After the last action point, aging applies. If the emperor survives, the economy, building progress, drill training and the march of returning 軍團 (UC-CORE-027h) follow, in that order. The turn's totals are reported and the next half-season starts.

## UC-CORE-013 Aging and death
- **UC-CORE-013a Aging:** From `BALANCE.aging.startAge`, the emperor loses 健康 at each turn end, starting at `baseLoss` and growing by 1 every `yearsPerStep` years.
- **UC-CORE-013b Death:** The emperor dies when 健康 reaches 0, after an action or after aging. The turn then doesn't advance and the economy isn't settled.

## UC-CORE-014 Regions
- **UC-CORE-014a Region stats:** Each region has an owner, a grid cell, and 民心, 人口 and 富庶 within their `STAT_REGISTRY` bounds.
- **UC-CORE-014b Loading:** A new game copies content's region data in order, and sets 國庫 to `BALANCE.startingTreasury`. Later changes to the data don't touch the state.
- **UC-CORE-014c No randomness:** Regions draw no random numbers, so adding regions doesn't change the officials or stats a seed produces.
- **UC-CORE-014d Foreign regions:** A region the player doesn't own is passive: its stats never change, it pays no tax, and it has no posts.
- **UC-CORE-014e Neighbours:** `regionNeighbours` gives the regions whose cell shares an edge with the region's cell, never diagonal, in region order. Owners don't matter.
- **UC-CORE-014f No neighbours:** A lone region, or an unknown ID, has no neighbours.
- **UC-CORE-014g Capital:** `capitalRegion` gives the first region marked as the capital in its data, or `null` when none is. It is static data, not stored in the state.

## UC-CORE-015 Economy
- **UC-CORE-015a Settling:** At each turn end the emperor survives, `settleEconomy` runs: upkeep and wages, then population (UC-CORE-016), then taxes, then the tax level's 民心 change (UC-CORE-021d), then bankruptcy. It doesn't change its inputs.
- **UC-CORE-015b Upkeep and wages:** 國庫 pays `BALANCE.upkeep`, plus wages for every 工匠, pool soldier and 軍團 soldier, each rounded down. The report gives the 工匠, pool and 軍團 wages apart. 國庫 has no bounds.
- **UC-CORE-015c Taxes:** On entering a half-season in `BALANCE.tax.collectOn`, each player region pays `regionTax`, from its 人口, 富庶 and 民心 and the tax level. The tax shows in the summary of the half-season before.
- **UC-CORE-015d Bankruptcy:** If 國庫 ends below 0, every player region loses `BALANCE.bankruptcyMoraleLoss` 民心, never below 0. The game goes on.

## UC-CORE-016 Population
- **UC-CORE-016a Yearly change:** On entering 春上, each player region's 人口 grows by `BALANCE.population.ratePercent` percent when 民心 + 富庶 is at least `growAtOrAbove`, and shrinks by as much when it is at most `shrinkAtOrBelow`.
- **UC-CORE-016b Before taxes:** The 春上 tax uses 人口 after this change.

## UC-CORE-017 舉薦人選
- **UC-CORE-017a Eligible 名臣:** A 名臣 is eligible when the emperor's gate stat is at or above its minimum and the 名臣 is not at court.
- **UC-CORE-017b Once per 早朝:** `canRecommend` is true during 早朝 until 舉薦 is used this half-season.
- **UC-CORE-017c 名臣 chance:** `recommend` first rolls whether a 名臣 comes forward. The chance, from `BALANCE.recommendation`, grows with 學識 + 魄力.
- **UC-CORE-017d Picking a 名臣:** On a hit, an eligible 名臣 is picked, weighted by 學識 for 文, 魄力 for 武 and their average for 文武. It keeps its fixed name and stats.
- **UC-CORE-017e Ordinary candidate:** On a miss, or with no eligible 名臣 of weight above 0, the candidate is an ordinary official drawn as at the start, with a free name.
- **UC-CORE-017f 舉薦 rejected:** Outside 早朝, or already used this half-season.
- **UC-CORE-017g Accept or decline:** Accepting adds the candidate as 賦閑 with a new ID. Declining discards it. Either way 舉薦 stays used until the next 早朝.
- **UC-CORE-017h Decision rejected:** Outside 早朝, or no candidate from this half-season.
- **UC-CORE-017i Coming back:** A declined 名臣 can be drawn again later. A declined ordinary candidate is gone.

## UC-CORE-018 開科取士
- **UC-CORE-018a Exam years:** 元年 is an exam year, then every `BALANCE.exam.intervalYears` years. `nextExamYear` gives the next one.
- **UC-CORE-018b Once per exam year:** `canHoldExam` is true during 早朝 in an exam year until the exam is held that year.
- **UC-CORE-018c Exam rejected:** Outside 早朝, not an exam year, or already held this year.
- **UC-CORE-018d Candidates:** `holdExam` draws `BALANCE.exam.candidates` candidates, with names unused in the game and the exam, and never reserved.
- **UC-CORE-018e 名臣 candidates:** Each slot rolls the 舉薦 名臣 chance. Only eligible 文 and 文武 名臣 can come, each at most once per exam.
- **UC-CORE-018f Ordinary candidates:** Stats come from `BALANCE.exam.ordinary`, which leans civil, or from the outlier table on an outlier roll.
- **UC-CORE-018g Confirming:** `confirmExam` adds the picked candidates as 賦閑, in candidate order, each once. Picking none is allowed. The rest are discarded.
- **UC-CORE-018h Confirm rejected:** Outside 早朝, no candidates from this half-season, or a position that isn't a candidate.
- **UC-CORE-018i Coming back:** A discarded 名臣 can come again later. A confirmed one cannot.

## UC-CORE-019 工匠
- **UC-CORE-019a Free population:** `freePopulation` is the player regions' 人口 minus all 工匠, pool soldiers and 軍團 soldiers, never below 0. 工匠 don't change region stats.
- **UC-CORE-019b Recruit limit:** `maxRecruit` is `BALANCE.works.recruitPercent` percent of the free population, rounded to the nearest `BALANCE.works.step`. Every 工匠 count is a whole number of steps.
- **UC-CORE-019c Once per 早朝:** `canRecruit` is true during 早朝 until 徵召 is used this half-season, while `maxRecruit` is above 0.
- **UC-CORE-019d Recruiting:** `recruitArtisans` adds idle 工匠. It draws no random numbers.
- **UC-CORE-019e Recruit rejected:** Outside 早朝, already used, or a count that isn't a whole number of steps from one step to `maxRecruit`.
- **UC-CORE-019f Releasing:** `releaseArtisans` removes idle 工匠 for free, as often as wanted. 工匠 on a building must be unassigned first.
- **UC-CORE-019g Release rejected:** Outside 早朝, or a count that isn't a whole number of steps from one step to the idle count.

## UC-CORE-020 營建工程
- **UC-CORE-020a Buildings:** A new game copies content's building list, in order, with no progress and no 工匠. There are no prerequisites or material costs.
- **UC-CORE-020b Status:** `buildingStatus` is completed, not started, or in progress (including paused). `halfSeasonsToFinish` gives the half-seasons left at the current 工匠.
- **UC-CORE-020c Assigning:** `assignArtisans` sets a building's 工匠, taking them from or returning them to idle. Setting 0 pauses it and keeps its progress.
- **UC-CORE-020d Assignment rejected:** Outside 早朝, an unknown or completed building, a count that isn't a whole number of steps, or not enough idle 工匠.
- **UC-CORE-020e Progress:** At each turn end the emperor survives, each building adds its 工匠 to its progress, capped at the requirement. On reaching it, the building is completed, its 工匠 go idle, and it is reported.
- **UC-CORE-020f On death:** When the emperor dies, no building progresses.

## UC-CORE-021 調整賦稅
- **UC-CORE-021a Levels:** The tax rate is one of five levels, 極輕 to 極重, starting at 平. Each has a tax multiplier and a 民心 change in `BALANCE.tax.levels`; 平 changes nothing.
- **UC-CORE-021b Setting:** `setTaxLevel` sets the rate during 早朝, as often as wanted. It is rejected outside 早朝 or for an unknown level.
- **UC-CORE-021c Collection:** Each collection uses the level set at that moment.
- **UC-CORE-021d 民心:** At every turn end, each player region's 民心 changes by the level's 民心 change, within bounds, after any tax is collected.
- **UC-CORE-021e Forecast:** `expectedTax` lists each player region's tax at a level, from today's stats.
- **UC-CORE-021f Next collection:** `nextCollection` gives the next half-season in `BALANCE.tax.collectOn`.

## UC-CORE-022 額外徵稅
- **UC-CORE-022a Amount:** `levyAmount` is `BALANCE.tax.levyFraction` of each player region's tax at the current level, rounded down and added up. With no player regions it is 0.
- **UC-CORE-022b Levying:** `levy` adds the amount to 國庫 at once and takes `BALANCE.tax.levyMoraleLoss` 民心 from every player region, never below 0. It is allowed when the amount is 0.
- **UC-CORE-022c Once per 早朝:** `canLevy` is true during 早朝 until the levy is used this half-season. `levy` is rejected outside 早朝 or when already used.

## UC-CORE-023 祭祀
- **UC-CORE-023a Once per reign year:** `sacrificedThisYear` is true once 祭祀 is held in the current reign year, until the next 春上. For now it is only recorded.
- **UC-CORE-023b Holding:** `holdSacrifice` takes `BALANCE.rites.sacrificeCost` from 國庫, which may go below 0, and changes nothing else.
- **UC-CORE-023c Spends 午:** The player stays in 早朝 after 祭祀. 午 is spent on leaving (UC-CORE-003c).
- **UC-CORE-023d 祭祀 rejected:** Outside 早朝, or already held this reign year.

## UC-CORE-024 士兵
- **UC-CORE-024a Army:** The nation has one pool of soldiers, starting at `BALANCE.army.startingSoldiers` with `startingTraining`. Soldiers come off the free population, like 工匠, and have no other effect yet. Everything in this use case acts on the pool only, never on a 軍團.
- **UC-CORE-024b Conscript limit:** `maxConscript` is `BALANCE.army.conscriptPercent` percent of the free population, rounded to the nearest `BALANCE.army.step`.
- **UC-CORE-024c Conscripting:** `conscriptSoldiers` adds soldiers, once per 早朝. `canConscript` says whether it is open.
- **UC-CORE-024d Dilution:** Recruits join with training 0, so training becomes the soldier-weighted average, rounded down. This applies at once, even during a drill.
- **UC-CORE-024e Conscript rejected:** Outside 早朝, already used, or a count that isn't a whole number of steps from one step to `maxConscript`.
- **UC-CORE-024f Releasing:** `releaseSoldiers` sends soldiers home for free, as often as wanted. Training doesn't change.
- **UC-CORE-024g Release rejected:** Outside 早朝, or a count that isn't a whole number of steps from one step to the soldier count.
- **UC-CORE-024h Wages:** Pool soldiers are paid with upkeep each half-season (UC-CORE-015b); 軍團 soldiers are paid apart (UC-CORE-026i). Unpaid wages lead to bankruptcy as usual.

## UC-CORE-025 操練軍隊
- **UC-CORE-025a Time left:** `drillTurnsLeft` gives the half-seasons of drill left: `BALANCE.army.drillTurns` in the half-season it starts, and 0 when none is running.
- **UC-CORE-025b Starting:** `startDrill` pays `BALANCE.army.drillCost` once, even into debt or with no soldiers. A drill can't be cancelled or extended.
- **UC-CORE-025c Drill rejected:** Outside 早朝, or while a drill is running.
- **UC-CORE-025d Training:** At each turn end during a drill, training rises by `BALANCE.army.drillGain`, never past `maxTraining`. The gain is reported, or nothing when no drill ran. Training never decays. Drill raises only the pool's training, never a 軍團's.
- **UC-CORE-025e On death:** When the emperor dies, training doesn't change.

## UC-CORE-026 組建軍團
- **UC-CORE-026a 軍團:** A 軍團 has an ID, a name, a 將軍, soldiers, training and a region. IDs are `legion-` plus a running count (`army.legionsFormed`), never reused. There is no limit on how many exist.
- **UC-CORE-026b Fixed while it exists:** A 軍團's soldiers and training never change. 徵召士兵, 解甲歸田 and 操練軍隊 act only on the pool. Its 將軍's stats have no effect.
- **UC-CORE-026c Size:** `maxLegionSoldiers` is the smaller of the pool's soldiers and `BALANCE.army.legionMaxSoldiers`. A size is a whole number of `BALANCE.army.step` from one step to that.
- **UC-CORE-026d Names:** `isValidLegionName` is true only for exactly two Han characters, untrimmed. The name is stored without 軍. No two existing 軍團 share a name; a disbanded one's name is free again.
- **UC-CORE-026e Name suggestions:** `drawLegionNameSuggestions` draws distinct unused names from content's pool, seeded from `rngState` and `legionsFormed`, without changing `rngState`. With too few free names it returns them all.
- **UC-CORE-026f Can form:** `canFormLegion` is true during 早朝 when there is a capital with no stationed 軍團, the pool has at least one step, and someone is 賦閑.
- **UC-CORE-026g Forming:** `formLegion` moves soldiers from the pool into a new 軍團 in the capital, with the pool's training, led by a 賦閑 official and free to move this half-season. The pool's training doesn't change.
- **UC-CORE-026h Form rejected:** Outside 早朝, no capital, the capital occupied, an unknown or non-賦閑 official, an invalid size, an invalid name, or a name in use.
- **UC-CORE-026i Wages:** Each half-season every 軍團 soldier, stationed or returning, is paid `wagePerSoldier` × `legionWageMultiplier`, reported apart (UC-CORE-015b). A 軍團 that disbands at a turn end is paid for that half-season.

## UC-CORE-027 調兵遣將
- **UC-CORE-027a Stationed and returning:** A 軍團 is stationed until recalled, then returning. At most one stationed 軍團 is in a region; returning ones don't count. `stationedLegion` gives a region's stationed 軍團.
- **UC-CORE-027b Moves:** `legionMoves` lists, in `regionNeighbours` order, the neighbouring player regions with no stationed 軍團. It is empty for an unknown or returning 軍團, or one that moved this half-season.
- **UC-CORE-027c Moving:** `moveLegion` puts a stationed 軍團 in one of its moves, at most once per half-season. It is free.
- **UC-CORE-027d Move rejected:** Outside 早朝, an unknown 軍團, returning, already moved, not a neighbour, not player-owned, or occupied.
- **UC-CORE-027e Route home:** `recallRoute` is the shortest path to the capital through player regions, as the regions still to enter. It is `[]` in the capital, and `null` with no path, no capital or an unknown 軍團. Stationed 軍團 don't block it. Ties go breadth-first in `regionNeighbours` order.
- **UC-CORE-027f 招回:** `canRecall` is true during 早朝 for a stationed 軍團 with a route. `recallLegion` disbands it at once in the capital, and otherwise makes it returning with its route stored. It can follow a move, and can't be cancelled.
- **UC-CORE-027g Recall rejected:** Outside 早朝, an unknown 軍團, already returning, or no route.
- **UC-CORE-027h March:** At each turn end the emperor survives, after drill training, each returning 軍團 enters the next region of its route, in list order. It passes stationed 軍團, and disbands on entering the capital. Nothing marches when the emperor dies.
- **UC-CORE-027i Fixed route:** The route is fixed at recall and not re-checked while marching. What happens when a region on it is lost is out of scope until conquest (#62).
- **UC-CORE-027j Disbanding:** The 軍團 is removed. Its soldiers rejoin the pool, whose training becomes the soldier-weighted average, rounded down. Its 將軍 is 賦閑 again and its name is free.

## UC-CORE-028 後宮
- **UC-CORE-028a Consorts:** The state holds every consort, in the order they joined. Each has an ID, a name, an age, a 位分 and a 寵愛.
- **UC-CORE-028b 位分:** 位分 are ranked in `CONSORT_RANK_IDS`, highest first. There is at most one 皇后.
- **UC-CORE-028c Starting 皇后:** A new game draws one 皇后 from content's 名妃 list with a stream derived from the seed, and `rngState` is unchanged, so a seed still gives the same stats and officials and every later outcome is unchanged. With an empty list there is no consort.
- **UC-CORE-028d No repeats:** A 名妃 already in the 後宮 is never drawn again.
- **UC-CORE-028e 寵愛:** 寵愛 stays within its `STAT_REGISTRY` bounds. It starts at `BALANCE.consorts.startingFavor` and changes only through interactions (UC-CORE-002), never at a turn end.
- **UC-CORE-028f Age:** A consort's age in 元年 is `BALANCE.ascensionAge` plus or minus up to `BALANCE.consorts.ageSpread`, drawn with the seed. It goes up with the reign year, like the emperor's, and has no effect yet: no illness and no death.
- **UC-CORE-028g By 位分:** `consortsByRank` lists the consorts highest 位分 first, and in joining order within a 位分.

## Turn flow
```mermaid
stateDiagram-v2
  [*] --> Map: createInitialState
  Map --> Palace: enterPalace
  Map --> Map: bestowGift or setConsortRank, once per consort per half-season
  Map --> Map: visitConsort, not the last action point
  Map --> TurnEnd: visitConsort, last action point
  Palace --> Map: returnToMap
  Map --> Court: enterPalace 宣政殿, at 朝 only
  Court --> Court: appointOfficial
  Court --> Court: recommend, then acceptCandidate or declineCandidate
  Court --> Court: holdExam in an exam year, then confirmExam
  Court --> Court: recruitArtisans once, releaseArtisans, assignArtisans
  Court --> Court: setTaxLevel, levy once
  Court --> Court: holdSacrifice once per reign year
  Court --> Court: conscriptSoldiers once, releaseSoldiers, startDrill when no drill is running
  Court --> Court: formLegion, moveLegion once per 軍團 per half-season, recallLegion
  Court --> Map: returnToMap, clock moves to 午, or to 夕 after holdSacrifice
  Palace --> Map: takeAction, not the last action point
  Palace --> TurnEnd: takeAction, last action point
  TurnEnd --> Economy: aging, emperor alive
  Economy --> Works: upkeep and wages, population, taxes, tax level 民心, bankruptcy
  Works --> Map: building progress and completions, drill training, returning 軍團 march, next turn
  Palace --> Dead: 健康 reaches 0
  TurnEnd --> Dead: 健康 reaches 0 after aging
  Dead --> [*]
```
