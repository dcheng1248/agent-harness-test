# content use cases

Status is `planned` or `implemented`. An `implemented` use case must be referenced by a test; once split, each sub-case must be. Structure is in `ARCHITECTURE.md`. The text and data values live in `src/`.

| ID | Use case | Status |
|---|---|---|
| UC-CONTENT-001 | 地域資料：本朝九州與外國地域 | implemented |
| UC-CONTENT-002 | 官員姓名庫與官位名稱 | implemented |
| UC-CONTENT-003 | 名臣名錄 | implemented |
| UC-CONTENT-004 | 營建工程名錄 | implemented |
| UC-CONTENT-005 | 諸國名錄 | implemented |
| UC-CONTENT-006 | 名妃名錄 | implemented |

## UC-CONTENT-001 Regions
- **UC-CONTENT-001a Home regions:** The nine regions of 九州 come first, owned by the player. 關中 is the only capital.
- **UC-CONTENT-001b Foreign regions:** Foreign regions follow, grouped by nation in nation-list order (UC-CONTENT-005), with historical place names that suit each power.
- **UC-CONTENT-001c Unique:** Every region has a unique ID, a unique Chinese name and its own grid cell. Cells are whole numbers from 0, and empty cells stand for sea or wasteland.
- **UC-CONTENT-001d Stats:** Foreign 民心 and 富庶 fall within the home regions' range, and their average 人口 is lower.
- **UC-CONTENT-001e Geography:** Home regions sit in the middle and east, 契丹 to the north and northeast, 高麗 east of 契丹, 吐蕃 west and 南詔 southwest. Each nation is one connected block, and 高麗 doesn't touch the home regions.
- **UC-CONTENT-001f Tax unchanged:** Foreign regions pay no tax, so the home regions' tax per collection is unchanged.

## UC-CONTENT-002 Official names and post names
- **UC-CONTENT-002a Name pool:** `officialNames` holds surnames and given names, distinct runs of Han characters, far more than a game needs.
- **UC-CONTENT-002b Reserved names:** `officialNames.reserved` is exactly the 名臣 names, so no ordinary official can have one.
- **UC-CONTENT-002c Post IDs:** No region ID equals a 部 ID or a central post ID.
- **UC-CONTENT-002d Post names:** `formatPostName` gives a central post's own name, a 部 post as 部 plus rank, and a region post as region plus office.

## UC-CONTENT-003 名臣
- **UC-CONTENT-003a List:** `notables` lists about sixty famous ministers and generals in historical order, each with a unique ID and name, a type (文, 武 or 文武), four stats and a gate.
- **UC-CONTENT-003b Stats:** Stats follow each person's reputation and type, within `STAT_REGISTRY` bounds. A few known for seizing power have high 野心 and lower 忠誠.
- **UC-CONTENT-003c Gates:** A gate is a minimum on one emperor stat, mostly 學識 for 文 and 魄力 for 武. Some are low enough for an early reign.

## UC-CONTENT-004 營建工程
- **UC-CONTENT-004a List:** `buildings` lists about twenty-five real national works, grouped by category, each with a unique ID and name, a one-line description and a category.
- **UC-CONTENT-004b Manpower:** Each needs a positive whole number of `BALANCE.works.step` in 工匠·半季, in proportion to its scale.

## UC-CONTENT-005 Nations
- **UC-CONTENT-005a List:** `nations` lists every owner in legend order: 本朝 first, then 契丹, 吐蕃, 高麗 and 南詔. They are data only, with no state or behaviour.
- **UC-CONTENT-005b Distinct:** Each nation has a unique ID, a Chinese name and its own map colour.
- **UC-CONTENT-005c Owners:** Every region's owner is a listed nation, and every nation owns at least one region.

## UC-CONTENT-006 名妃
- **UC-CONTENT-006a List:** `famousConsorts` lists about thirty famous historical consorts in historical order, each with a unique kebab-case ID and a unique name of two to four Han characters, built like the 名臣 list.
- **UC-CONTENT-006b Names:** A name is the person's recorded personal name, or a fitting made-up one where history records none. It never contains a title such as 皇后 or 妃.
- **UC-CONTENT-006c Portrait** (planned): An entry may name a portrait. None does yet, so every consort shows the placeholder.

## Text rules
- Every `core` registry entry has text, enforced by the types.
- Every tax level in `TAX_LEVEL_IDS` has a name: 極輕, 輕, 平, 重, 極重.
- Every palace has a description except 宣政殿, which has no panel to show one.
- `eraNamePool` entries are original, and each passes `isValidEraName`.
- `legionNamePool` holds 軍團 names in a martial style, without the 軍 suffix. Entries are unique, each passes `isValidLegionName`, and there are far more than the suggestions a screen shows.
- Every court option in `COURT_OPTION_IDS` has a name, including 兵部's 組建軍團 and 調兵遣將.
- Every 位分 in `CONSORT_RANK_IDS` has a name, and 寵愛 has a stat label.
- Every interaction in `CONSORT_VISIT_IDS` has a name: 閒談 and 侍寢.

## Formatting
Format functions in `src/format.ts` turn numbers and changes into player-facing text:
- `formatChineseNumber(n)` writes 1 to 199 in Chinese numerals, such as 十六 and 一百零五.
- `formatDate(eraName, reignYear, halfSeason)`, such as 「承平元年 春上」. Year 1 is 元.
- `formatAge(age)`, such as 「十六歲」.
- `formatAmount(n)` uses Arabic digits with `,` every three digits, and `−` (U+2212) for negatives.
- `formatChanges(changes)` lists stat changes with their labels and signs, in the given order, such as 「學識 +3，健康 −1」. An empty list gives the `noChange` text.
- `formatTaels(n)` is `formatAmount(n)` followed by the tael unit.
- `formatEconomy(report)` gives the tax income and the upkeep. The tax part appears only when `taxIncome` is above 0. It leaves out the 工匠 and soldier wages, which have their own line.
- `formatWages(artisanWages, soldierWages, legionWages = 0)` gives the wages line: the 工匠 wages part (its label and the amount in taels, shown as a loss), then the soldier wages part (its own label, the same way), then the 軍團 wages part (its own label, the same way), joined like the other lists. Each part appears only when it is above 0.
- `formatLegionName(name)` gives a 軍團's display name: its name followed by 軍.
- `formatConsortTitle(rank, name)` gives a consort's title: the 位分's name, a space and the consort's name, such as 「皇后 衛子夫」.
- `formatTrainingChange(amount)` gives the training line of the turn summary: the training label and the change with its sign, such as 「訓練 +2」. 0 is written with `+`.
- `formatArtisans(n)` is `formatAmount(n)` followed by the unit for persons.
- `formatReign(years)`, such as 「在位十二年」. `formatLifespan(age)`, such as 「享年五十八歲」.
